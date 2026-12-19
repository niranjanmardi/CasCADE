package com.isaisambavam.app.data.personal

import android.content.Context
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.util.Log
import com.isaisambavam.app.data.YtMusicRepository
import com.isaisambavam.app.data.innertube.Innertube
import com.isaisambavam.app.data.innertube.InnertubeParser
import com.isaisambavam.app.data.model.Song
import com.isaisambavam.app.data.stats.ListeningStats
import com.isaisambavam.app.data.stats.TrackEntry
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit
import org.json.JSONObject
import java.io.File
import java.time.LocalDate
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicInteger

/**
 * Local disk-backed cache of validated track release years and language codes
 * so Music Age & Wrapped work offline from previously played metadata without
 * confusing upload dates or compilations for original release years.
 */
object TrackMetadataEnricher {

    private const val TAG = "IsaiTrackMeta"
    private const val FILE_NAME = "track_meta_cache.json"
    private val YEAR_REGEX = Regex("""\b((?:19|20)\d{2})\b""")

    private lateinit var cacheFile: File
    private lateinit var appContext: Context

    private val yearsByVideoId = ConcurrentHashMap<String, Int>()
    private val langByVideoId = ConcurrentHashMap<String, String>()
    private val attemptedThisSession = ConcurrentHashMap.newKeySet<String>()
    private val inFlight = ConcurrentHashMap.newKeySet<String>()

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    fun init(context: Context) {
        appContext = context.applicationContext
        cacheFile = File(appContext.filesDir, FILE_NAME)
        scope.launch { loadFromDisk() }
    }

    fun cachedYear(videoId: String): Int? = yearsByVideoId[videoId]?.takeIf { it > 0 }

    fun cachedLanguageCode(videoId: String): String? = langByVideoId[videoId]

    fun recordLanguageIfAbsent(song: Song) {
        if (song.videoId.isBlank()) return
        val existing = langByVideoId[song.videoId]
        val override = PersonalProfileStore.state.value.trackLanguageOverrides[song.videoId]
        if (override != null) {
            langByVideoId[song.videoId] = override.code
            return
        }
        if (existing != null) return
        val classified = MusicLanguageClassifier.classify(
            title = song.title,
            artist = song.artist,
            album = song.albumName,
            videoId = song.videoId,
            overrides = PersonalProfileStore.state.value.trackLanguageOverrides,
        )
        classified.language?.let { lang ->
            langByVideoId[song.videoId] = lang.code
            persistAsync()
        }
    }

    fun enrichAsync(song: Song, onResolved: ((year: Int?, langCode: String?) -> Unit)? = null) {
        if (song.videoId.isBlank()) return
        recordLanguageIfAbsent(song)
        val cached = cachedYear(song.videoId)
        if (cached != null) {
            onResolved?.invoke(cached, langByVideoId[song.videoId])
            return
        }
        if (song.videoId in attemptedThisSession || !inFlight.add(song.videoId)) return
        scope.launch {
            try {
                attemptedThisSession.add(song.videoId)
                val resolvedYear = resolveYearSafely(song)
                if (resolvedYear != null) {
                    yearsByVideoId[song.videoId] = resolvedYear
                    persistAsync()
                }
                onResolved?.invoke(resolvedYear, langByVideoId[song.videoId])
            } finally {
                inFlight.remove(song.videoId)
            }
        }
    }

    /**
     * Retroactively enriches qualified historical [TrackEntry] rows that are missing
     * verified original release years or language codes using local audio tags or
     * authorized album headers (never video upload dates).
     */
    suspend fun enrichHistoryEntries(entries: List<TrackEntry>, maxCount: Int = 35): Int {
        val pending = entries
            .filter { it.plays > 0 || it.ms >= 30_000L }
            .sortedByDescending { it.ms }
            .filter { (it.releaseYear == null && cachedYear(it.id) == null) && it.id !in attemptedThisSession }
            .take(maxCount)
        if (pending.isEmpty()) return 0

        val semaphore = Semaphore(3)
        val updatedCount = AtomicInteger(0)
        val anyCacheChanged = AtomicBoolean(false)
        coroutineScope {
            pending.map { entry ->
                async(Dispatchers.IO) {
                    semaphore.withPermit {
                        val song = Song(
                            videoId = entry.id,
                            title = entry.title,
                            artist = entry.artist,
                            thumbnailUrl = entry.art,
                            artistId = entry.artistId,
                            albumId = entry.albumId,
                            albumName = entry.album,
                        )
                        val hadLang = langByVideoId.containsKey(entry.id)
                        recordLanguageIfAbsent(song)
                        val year = resolveYearSafely(song)
                        val langCode = langByVideoId[entry.id]
                        if (!hadLang && langCode != null) {
                            anyCacheChanged.set(true)
                        }
                        if (year != null) {
                            attemptedThisSession.add(entry.id)
                            yearsByVideoId[entry.id] = year
                            updatedCount.incrementAndGet()
                            anyCacheChanged.set(true)
                        }
                        if (year != null || langCode != null) {
                            ListeningStats.updateTrackMetadata(
                                videoId = entry.id,
                                releaseYear = year,
                                languageCode = langCode,
                            )
                        }
                    }
                }
            }.awaitAll()
        }
        if (anyCacheChanged.get()) persistAsync()
        return updatedCount.get()
    }

    private suspend fun resolveYearSafely(song: Song): Int? {
        val currentYear = LocalDate.now().year
        // 1. Local file tags via MediaMetadataRetriever (offline, original audio tag)
        val localUri = song.localUri
        if (!localUri.isNullOrBlank() && ::appContext.isInitialized) {
            val tagYear = readLocalTagYear(appContext, localUri, currentYear, song.albumName, song.title)
            if (tagYear != null) return tagYear
        }

        // 2. Remote catalogue album release year (never YouTube video upload date!)
        if (song.videoId.length == 11 && song.localUri == null) {
            val linked = if (song.albumId.isNullOrBlank()) {
                YtMusicRepository.trackLinks(song.videoId).getOrNull() ?: song
            } else {
                song
            }
            val albumId = linked.albumId ?: return null
            val albumTitle = linked.albumName ?: song.albumName
            val header = runCatching { InnertubeParser.parseBrowseHeader(Innertube.browse(albumId)) }.getOrNull()
                ?: return null
            val extracted = header.subtitle
                .split('•')
                .asSequence()
                .map { it.trim() }
                .mapNotNull { part -> YEAR_REGEX.find(part)?.groupValues?.getOrNull(1)?.toIntOrNull() }
                .firstOrNull()
            return WrappedAnalytics.validateReleaseYear(
                rawYear = extracted,
                albumTitle = header.title.ifBlank { albumTitle.orEmpty() },
                songTitle = song.title,
                currentYear = currentYear,
            )
        }
        return null
    }

    private fun readLocalTagYear(
        context: Context,
        uriString: String,
        currentYear: Int,
        albumTitle: String?,
        songTitle: String?,
    ): Int? = runCatching {
        val retriever = MediaMetadataRetriever()
        try {
            retriever.setDataSource(context, Uri.parse(uriString))
            val raw = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_YEAR)
                ?: retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DATE)
                ?: return@runCatching null
            val parsed = YEAR_REGEX.find(raw)?.groupValues?.getOrNull(1)?.toIntOrNull()
            WrappedAnalytics.validateReleaseYear(
                rawYear = parsed,
                albumTitle = albumTitle,
                songTitle = songTitle,
                currentYear = currentYear,
            )
        } finally {
            runCatching { retriever.release() }
        }
    }.getOrNull()

    fun clearCache() {
        yearsByVideoId.clear()
        langByVideoId.clear()
        attemptedThisSession.clear()
        inFlight.clear()
        if (::cacheFile.isInitialized) {
            scope.launch { runCatching { cacheFile.delete() } }
        }
    }

    private fun loadFromDisk() {
        if (!::cacheFile.isInitialized || !cacheFile.isFile) return
        runCatching {
            val root = JSONObject(cacheFile.readText())
            root.optJSONObject("years")?.let { obj ->
                val keys = obj.keys()
                while (keys.hasNext()) {
                    val k = keys.next()
                    val yr = obj.optInt(k, -1)
                    if (yr > 0) yearsByVideoId[k] = yr
                }
            }
            root.optJSONObject("langs")?.let { obj ->
                val keys = obj.keys()
                while (keys.hasNext()) {
                    val k = keys.next()
                    val code = obj.optString(k, "")
                    if (code.isNotBlank()) langByVideoId[k] = code
                }
            }
        }.onFailure { Log.w(TAG, "Failed reading metadata cache", it) }
    }

    private fun persistAsync() {
        if (!::cacheFile.isInitialized) return
        scope.launch {
            runCatching {
                val root = JSONObject().apply {
                    put(
                        "years",
                        JSONObject().apply {
                            yearsByVideoId.forEach { (k, v) -> put(k, v) }
                        },
                    )
                    put(
                        "langs",
                        JSONObject().apply {
                            langByVideoId.forEach { (k, v) -> put(k, v) }
                        },
                    )
                }
                cacheFile.parentFile?.mkdirs()
                val tmp = File(cacheFile.parentFile, "$FILE_NAME.tmp")
                tmp.writeText(root.toString())
                if (!tmp.renameTo(cacheFile)) {
                    cacheFile.delete()
                    tmp.renameTo(cacheFile)
                }
            }.onFailure { Log.w(TAG, "Failed writing metadata cache", it) }
        }
    }
}
