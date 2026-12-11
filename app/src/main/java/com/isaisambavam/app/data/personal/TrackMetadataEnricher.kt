package com.isaisambavam.app.data.personal

import android.content.Context
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.util.Log
import com.isaisambavam.app.data.YtMusicRepository
import com.isaisambavam.app.data.innertube.Innertube
import com.isaisambavam.app.data.innertube.InnertubeParser
import com.isaisambavam.app.data.model.Song
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.io.File
import java.time.LocalDate
import java.util.concurrent.ConcurrentHashMap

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
        if (yearsByVideoId.containsKey(song.videoId)) {
            onResolved?.invoke(cachedYear(song.videoId), langByVideoId[song.videoId])
            return
        }
        if (!inFlight.add(song.videoId)) return
        scope.launch {
            try {
                val resolvedYear = resolveYearSafely(song)
                // -1 sentinel prevents repeatedly querying unavailable tracks
                yearsByVideoId[song.videoId] = resolvedYear ?: -1
                persistAsync()
                onResolved?.invoke(resolvedYear, langByVideoId[song.videoId])
            } finally {
                inFlight.remove(song.videoId)
            }
        }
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
                    yearsByVideoId[k] = obj.optInt(k, -1)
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
