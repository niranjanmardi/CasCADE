package com.isaisambavam.app.data.personal

import android.content.Context
import com.isaisambavam.app.data.stats.ListeningStats
import com.isaisambavam.app.data.stats.RankedEntry
import com.isaisambavam.app.data.stats.RankedSong
import com.isaisambavam.app.data.stats.ReplayPeriod
import com.isaisambavam.app.data.stats.ReplaySummary
import com.isaisambavam.app.data.stats.TrackEntry
import org.json.JSONObject
import java.io.File
import java.time.LocalDate
import java.util.concurrent.ConcurrentHashMap
import kotlin.math.abs
import kotlin.math.roundToInt

enum class WrappedPeriod(val label: String, val replayPeriod: ReplayPeriod) {
    MONTHLY("This Month", ReplayPeriod.THIS_MONTH),
    YEARLY("This Year", ReplayPeriod.THIS_YEAR),
    ALL_TIME("All Time", ReplayPeriod.ALL_TIME),
}

data class RankedLanguage(
    val language: MusicLanguage,
    val ms: Long,
    val plays: Int,
)

data class TrackYearStat(
    val song: RankedSong,
    val releaseYear: Int,
)

data class MusicAgeResult(
    val eligible: Boolean,
    val musicAge: Int?,
    val averageSongAge: Double?,
    val weightedReleaseYear: Double?,
    val qualifiedTracksWithYear: Int,
    val totalQualifiedTracks: Int,
    val coverageFraction: Float,
    val insufficientReason: String? = null,
) {
    companion object {
        const val MIN_QUALIFIED_TRACKS = 10
        const val MIN_COVERAGE_FRACTION = 0.25f
        const val REFERENCE_OFFSET = 18
        const val INSUFFICIENT_DATA_MESSAGE =
            "Your music story is still being written. Listen to more songs to discover your Music Age."
    }
}

data class AgeComparisonResult(
    val actualAge: Int,
    val musicAge: Int,
    val differenceYears: Int,
    val averageSongAge: Double,
    val summaryLine: String,
)

data class EraPersonality(
    val title: String,
    val message: String,
)

data class WrappedReport(
    val period: WrappedPeriod,
    val periodTitle: String,
    val totalMinutes: Long,
    val totalHours: Long,
    val totalPlays: Int,
    val uniqueSongs: Int,
    val mostPlayedSong: RankedSong?,
    val topFiveSongs: List<RankedSong>,
    val topFiveArtists: List<RankedEntry>,
    val favouriteAlbum: RankedEntry?,
    val mostListenedLanguage: RankedLanguage?,
    val languageBreakdown: List<RankedLanguage>,
    val decadeDurationsMs: Map<Int, Long>,
    val favouriteDecade: Int?,
    val oldestSong: TrackYearStat?,
    val newestSong: TrackYearStat?,
    val musicAge: MusicAgeResult,
    val ageComparison: AgeComparisonResult?,
    val eraPersonality: EraPersonality?,
    val isYearEndRecapAvailable: Boolean,
) {
    val hasAnyListeningData: Boolean
        get() = totalPlays > 0 || totalMinutes > 0 || topFiveSongs.isNotEmpty()
}

/**
 * Pure analytics & Music Age computation for ISAI Wrapped, backed by [ListeningStats].
 */
object WrappedAnalytics {

    private data class PersistedAgeSnapshot(
        val fingerprint: String,
        val eligible: Boolean,
        val musicAge: Int?,
        val averageSongAge: Double?,
        val weightedReleaseYear: Double?,
        val qualifiedTracksWithYear: Int,
        val totalQualifiedTracks: Int,
        val coverageFraction: Float,
        val eraTitle: String?,
        val eraMessage: String?,
    )

    private var snapshotFile: File? = null
    private val snapshotCache = ConcurrentHashMap<String, PersistedAgeSnapshot>()

    @Synchronized
    fun init(context: Context) {
        snapshotFile = File(context.applicationContext.filesDir, "cascade_wrapped_snapshots.json")
        loadSnapshotsFromDisk()
    }

    @Synchronized
    fun clearPersistedSnapshots() {
        snapshotCache.clear()
        runCatching { snapshotFile?.delete() }
    }

    fun cachedMusicAge(
        period: WrappedPeriod = WrappedPeriod.YEARLY,
        date: LocalDate = LocalDate.now(),
    ): Int? =
        snapshotCache[periodStorageKey(period, date)]?.takeIf { it.eligible }?.musicAge
            ?: snapshotCache[periodStorageKey(WrappedPeriod.ALL_TIME, date)]?.takeIf { it.eligible }?.musicAge

    private fun periodStorageKey(period: WrappedPeriod, date: LocalDate): String = when (period) {
        WrappedPeriod.MONTHLY -> "${period.name}:${date.year}-${date.monthValue}"
        WrappedPeriod.YEARLY -> "${period.name}:${date.year}"
        WrappedPeriod.ALL_TIME -> "${period.name}:all"
    }

    private fun historyFingerprint(summary: ReplaySummary, profile: PersonalProfileState): String =
        "${summary.totalPlays}:${summary.totalMs}:${summary.distinctSongs}:${profile.age ?: -1}"

    @Synchronized
    private fun loadSnapshotsFromDisk() {
        val file = snapshotFile ?: return
        if (!file.isFile) return
        runCatching {
            val root = JSONObject(file.readText())
            val keys = root.keys()
            while (keys.hasNext()) {
                val k = keys.next()
                val obj = root.optJSONObject(k) ?: continue
                snapshotCache[k] = PersistedAgeSnapshot(
                    fingerprint = obj.optString("fingerprint", ""),
                    eligible = obj.optBoolean("eligible", false),
                    musicAge = obj.optInt("musicAge", -1).takeIf { it > 0 && !obj.isNull("musicAge") },
                    averageSongAge = obj.optDouble("averageSongAge", Double.NaN).takeIf { !it.isNaN() && !obj.isNull("averageSongAge") },
                    weightedReleaseYear = obj.optDouble("weightedReleaseYear", Double.NaN).takeIf { !it.isNaN() && !obj.isNull("weightedReleaseYear") },
                    qualifiedTracksWithYear = obj.optInt("qualifiedTracksWithYear", 0),
                    totalQualifiedTracks = obj.optInt("totalQualifiedTracks", 0),
                    coverageFraction = obj.optDouble("coverageFraction", 0.0).toFloat(),
                    eraTitle = obj.optString("eraTitle", "").takeIf { it.isNotBlank() && !obj.isNull("eraTitle") },
                    eraMessage = obj.optString("eraMessage", "").takeIf { it.isNotBlank() && !obj.isNull("eraMessage") },
                )
            }
        }
    }

    @Synchronized
    private fun saveSnapshotsToDisk() {
        val file = snapshotFile ?: return
        runCatching {
            val root = JSONObject()
            snapshotCache.forEach { (k, snap) ->
                root.put(
                    k,
                    JSONObject().apply {
                        put("fingerprint", snap.fingerprint)
                        put("eligible", snap.eligible)
                        put("musicAge", snap.musicAge ?: JSONObject.NULL)
                        put("averageSongAge", snap.averageSongAge ?: JSONObject.NULL)
                        put("weightedReleaseYear", snap.weightedReleaseYear ?: JSONObject.NULL)
                        put("qualifiedTracksWithYear", snap.qualifiedTracksWithYear)
                        put("totalQualifiedTracks", snap.totalQualifiedTracks)
                        put("coverageFraction", snap.coverageFraction.toDouble())
                        put("eraTitle", snap.eraTitle ?: JSONObject.NULL)
                        put("eraMessage", snap.eraMessage ?: JSONObject.NULL)
                    },
                )
            }
            file.writeText(root.toString())
        }
    }

    private val COMPILATION_OR_REMASTER_MARKERS = listOf(
        "remaster", "remastered", "greatest hits", "best of", "anthology",
        "compilation", "collection", "jukebox", "superhits", "mega hits",
        "reissue", "anniversary edition", "deluxe edition",
    )

    fun validateReleaseYear(
        rawYear: Int?,
        albumTitle: String? = null,
        songTitle: String? = null,
        currentYear: Int = LocalDate.now().year,
    ): Int? {
        val year = rawYear ?: return null
        if (year !in 1920..currentYear) return null
        val metaText = "${albumTitle.orEmpty()} ${songTitle.orEmpty()}".lowercase()
        // Reject years likely taken from compilation/remaster packages unless original year is known.
        if (COMPILATION_OR_REMASTER_MARKERS.any { metaText.contains(it) }) {
            return null
        }
        return year
    }

    suspend fun buildReport(
        period: WrappedPeriod,
        profile: PersonalProfileState,
        currentDate: LocalDate = LocalDate.now(),
        enrichMissingMetadata: Boolean = false,
    ): WrappedReport {
        var rawTracks: List<TrackEntry> = ListeningStats.trackEntriesForPeriod(period.replayPeriod)
        val summaryBefore = ListeningStats.summary(period.replayPeriod)
        val storageKey = periodStorageKey(period, currentDate)
        val fingerprint = historyFingerprint(summaryBefore, profile)
        val cachedSnap = snapshotCache[storageKey]?.takeIf { it.fingerprint == fingerprint }

        if (cachedSnap == null && enrichMissingMetadata && rawTracks.isNotEmpty()) {
            val updated = TrackMetadataEnricher.enrichHistoryEntries(rawTracks)
            if (updated > 0) {
                rawTracks = ListeningStats.trackEntriesForPeriod(period.replayPeriod)
            }
        }
        val summary: ReplaySummary = ListeningStats.summary(period.replayPeriod)
        val computed = computeFromInputs(
            period = period,
            summary = summary,
            trackEntries = rawTracks,
            profile = profile,
            currentDate = currentDate,
        )
        if (cachedSnap != null && cachedSnap.eligible && cachedSnap.musicAge != null) {
            val restoredAge = MusicAgeResult(
                eligible = true,
                musicAge = cachedSnap.musicAge,
                averageSongAge = cachedSnap.averageSongAge,
                weightedReleaseYear = cachedSnap.weightedReleaseYear,
                qualifiedTracksWithYear = cachedSnap.qualifiedTracksWithYear,
                totalQualifiedTracks = cachedSnap.totalQualifiedTracks,
                coverageFraction = cachedSnap.coverageFraction,
            )
            val restoredComparison = if (cachedSnap.averageSongAge != null && profile.age != null) {
                AgeComparisonResult(
                    actualAge = profile.age,
                    musicAge = cachedSnap.musicAge,
                    differenceYears = cachedSnap.musicAge - profile.age,
                    averageSongAge = cachedSnap.averageSongAge,
                    summaryLine = comparisonLine(profile.age, cachedSnap.musicAge),
                )
            } else {
                computed.ageComparison
            }
            val restoredEra = if (cachedSnap.eraTitle != null && cachedSnap.eraMessage != null) {
                EraPersonality(cachedSnap.eraTitle, cachedSnap.eraMessage)
            } else {
                computed.eraPersonality
            }
            return computed.copy(
                musicAge = restoredAge,
                ageComparison = restoredComparison,
                eraPersonality = restoredEra,
            )
        }

        if (computed.hasAnyListeningData) {
            snapshotCache[storageKey] = PersistedAgeSnapshot(
                fingerprint = historyFingerprint(summary, profile),
                eligible = computed.musicAge.eligible,
                musicAge = computed.musicAge.musicAge,
                averageSongAge = computed.musicAge.averageSongAge,
                weightedReleaseYear = computed.musicAge.weightedReleaseYear,
                qualifiedTracksWithYear = computed.musicAge.qualifiedTracksWithYear,
                totalQualifiedTracks = computed.musicAge.totalQualifiedTracks,
                coverageFraction = computed.musicAge.coverageFraction,
                eraTitle = computed.eraPersonality?.title,
                eraMessage = computed.eraPersonality?.message,
            )
            saveSnapshotsToDisk()
        }
        return computed
    }

    fun formatDurationReadable(totalMinutes: Long): String {
        val mins = totalMinutes.coerceAtLeast(0L)
        if (mins < 60L) return if (mins == 1L) "1 minute" else "$mins minutes"
        val hrs = mins / 60L
        val rem = mins % 60L
        if (rem == 0L) return if (hrs == 1L) "1 hour" else "$hrs hours"
        val hrLabel = if (hrs == 1L) "1 hr" else "$hrs hrs"
        return "$hrLabel $rem min"
    }

    fun formatDurationCompact(totalMinutes: Long): String {
        val mins = totalMinutes.coerceAtLeast(0L)
        if (mins < 60L) return "${mins}m"
        val hrs = mins / 60L
        val rem = mins % 60L
        return if (rem == 0L) "${hrs}h" else "${hrs}h ${rem}m"
    }

    fun formatTrackDurationShort(ms: Long): String {
        val mins = ms.coerceAtLeast(0L) / 60_000L
        return if (mins < 1L) "<1m" else "${mins}m"
    }

    fun formatPlayCount(plays: Int): String =
        if (plays == 1) "1 play" else "$plays plays"

    internal fun computeFromInputs(
        period: WrappedPeriod,
        summary: ReplaySummary,
        trackEntries: List<TrackEntry>,
        profile: PersonalProfileState,
        currentDate: LocalDate = LocalDate.now(),
    ): WrappedReport {
        val currentYear = currentDate.year
        val overrides = profile.trackLanguageOverrides

        // Qualified plays: tracks with at least 1 qualified play or >= 30s active listening
        val qualifiedEntries = trackEntries.filter { it.plays > 0 || it.ms >= 30_000L }

        // Language breakdown
        val langTotals = LinkedHashMap<MusicLanguage, Pair<Long, Int>>()
        trackEntries.forEach { entry ->
            val resolved = overrides[entry.id]
                ?: MusicLanguage.fromCode(entry.lang)
                ?: MusicLanguageClassifier.classify(
                    title = entry.title,
                    artist = entry.artist,
                    album = entry.album,
                    videoId = entry.id,
                    overrides = overrides,
                ).language
            if (resolved != null && entry.ms > 0L) {
                val prev = langTotals[resolved] ?: (0L to 0)
                langTotals[resolved] = (prev.first + entry.ms) to (prev.second + entry.plays)
            }
        }
        val languageBreakdown = langTotals.entries
            .sortedByDescending { it.value.first }
            .map { RankedLanguage(it.key, it.value.first, it.value.second) }

        // Validated release year map
        val entryYearById = HashMap<String, Int>()
        val decadeDurations = LinkedHashMap<Int, Long>()
        var oldestStat: TrackYearStat? = null
        var newestStat: TrackYearStat? = null

        val rankedById = summary.songs.associateBy { it.song.videoId }
        qualifiedEntries.forEach { entry ->
            val validatedYear = validateReleaseYear(
                rawYear = entry.releaseYear ?: TrackMetadataEnricher.cachedYear(entry.id),
                albumTitle = entry.album,
                songTitle = entry.title,
                currentYear = currentYear,
            ) ?: return@forEach

            entryYearById[entry.id] = validatedYear
            val decade = (validatedYear / 10) * 10
            decadeDurations[decade] = (decadeDurations[decade] ?: 0L) + entry.ms.coerceAtLeast(1L)

            val rankedSong = rankedById[entry.id] ?: RankedSong(
                song = com.isaisambavam.app.data.model.Song(
                    videoId = entry.id,
                    title = entry.title,
                    artist = entry.artist,
                    thumbnailUrl = entry.art,
                    artistId = entry.artistId,
                    albumId = entry.albumId,
                    albumName = entry.album,
                ),
                ms = entry.ms,
                plays = entry.plays,
            )
            if (oldestStat == null || validatedYear < oldestStat!!.releaseYear) {
                oldestStat = TrackYearStat(rankedSong, validatedYear)
            }
            if (newestStat == null || validatedYear > newestStat!!.releaseYear) {
                newestStat = TrackYearStat(rankedSong, validatedYear)
            }
        }

        val musicAge = calculateMusicAge(
            qualifiedTracks = qualifiedEntries,
            validatedYearById = entryYearById,
            currentYear = currentYear,
        )

        val ageComparison = if (musicAge.eligible && musicAge.musicAge != null && musicAge.averageSongAge != null && profile.age != null) {
            val diff = musicAge.musicAge - profile.age
            AgeComparisonResult(
                actualAge = profile.age,
                musicAge = musicAge.musicAge,
                differenceYears = diff,
                averageSongAge = musicAge.averageSongAge,
                summaryLine = comparisonLine(profile.age, musicAge.musicAge),
            )
        } else {
            null
        }

        val favouriteDecade = decadeDurations.entries.maxByOrNull { it.value }?.key
        val eraPersonality = determineEraPersonality(
            musicAge = musicAge,
            decadeDurations = decadeDurations,
            seed = summary.distinctSongs + summary.totalPlays,
        )

        return WrappedReport(
            period = period,
            periodTitle = if (period == WrappedPeriod.YEARLY) "${currentDate.year} CasCade Wrapped" else "${summary.label} Wrapped",
            totalMinutes = summary.minutes,
            totalHours = summary.hours,
            totalPlays = summary.totalPlays,
            uniqueSongs = summary.distinctSongs,
            mostPlayedSong = summary.songs.firstOrNull(),
            topFiveSongs = summary.songs.take(5),
            topFiveArtists = summary.artists.take(5),
            favouriteAlbum = summary.albums.firstOrNull(),
            mostListenedLanguage = languageBreakdown.firstOrNull(),
            languageBreakdown = languageBreakdown,
            decadeDurationsMs = decadeDurations.toSortedMap(),
            favouriteDecade = favouriteDecade,
            oldestSong = oldestStat,
            newestSong = newestStat,
            musicAge = musicAge,
            ageComparison = ageComparison,
            eraPersonality = eraPersonality,
            isYearEndRecapAvailable = currentDate.monthValue == 12 || !summary.isEmpty,
        )
    }

    /**
     * Exact formula:
     *   Weighted Release Year = Sum(Track Release Year * Listening Duration) / Sum(Listening Duration)
     *   Average Song Age      = Current Year - Weighted Release Year
     *   Music Age             = Round(Average Song Age + 18)
     */
    fun calculateMusicAge(
        qualifiedTracks: List<TrackEntry>,
        validatedYearById: Map<String, Int>,
        currentYear: Int,
    ): MusicAgeResult {
        val distinctQualified = qualifiedTracks.distinctBy { it.id }
        val totalQualifiedCount = distinctQualified.size
        val withYear = distinctQualified.mapNotNull { entry ->
            val year = validatedYearById[entry.id] ?: return@mapNotNull null
            entry to year
        }
        val tracksWithYear = withYear.size
        val coverage = if (totalQualifiedCount > 0) {
            tracksWithYear.toFloat() / totalQualifiedCount.toFloat()
        } else {
            0f
        }

        if (tracksWithYear < MusicAgeResult.MIN_QUALIFIED_TRACKS ||
            coverage < MusicAgeResult.MIN_COVERAGE_FRACTION
        ) {
            return MusicAgeResult(
                eligible = false,
                musicAge = null,
                averageSongAge = null,
                weightedReleaseYear = null,
                qualifiedTracksWithYear = tracksWithYear,
                totalQualifiedTracks = totalQualifiedCount,
                coverageFraction = coverage,
                insufficientReason = MusicAgeResult.INSUFFICIENT_DATA_MESSAGE,
            )
        }

        var weightedYearNumerator = 0.0
        var totalWeight = 0.0
        for ((entry, year) in withYear) {
            val weight = entry.ms.coerceAtLeast(1L).toDouble()
            weightedYearNumerator += year.toDouble() * weight
            totalWeight += weight
        }
        if (totalWeight <= 0.0) {
            return MusicAgeResult(
                eligible = false,
                musicAge = null,
                averageSongAge = null,
                weightedReleaseYear = null,
                qualifiedTracksWithYear = tracksWithYear,
                totalQualifiedTracks = totalQualifiedCount,
                coverageFraction = coverage,
                insufficientReason = MusicAgeResult.INSUFFICIENT_DATA_MESSAGE,
            )
        }

        val weightedReleaseYear = weightedYearNumerator / totalWeight
        val averageSongAge = (currentYear.toDouble() - weightedReleaseYear).coerceAtLeast(0.0)
        val musicAge = (averageSongAge + MusicAgeResult.REFERENCE_OFFSET).roundToInt()

        return MusicAgeResult(
            eligible = true,
            musicAge = musicAge,
            averageSongAge = averageSongAge,
            weightedReleaseYear = weightedReleaseYear,
            qualifiedTracksWithYear = tracksWithYear,
            totalQualifiedTracks = totalQualifiedCount,
            coverageFraction = coverage,
        )
    }

    internal fun determineEraPersonality(
        musicAge: MusicAgeResult,
        decadeDurations: Map<Int, Long>,
        seed: Int,
    ): EraPersonality? {
        if (!musicAge.eligible || musicAge.weightedReleaseYear == null) {
            return if (decadeDurations.isNotEmpty()) {
                EraPersonality(
                    title = "Timeless Listener",
                    message = "Good music has no expiry date.",
                )
            } else {
                null
            }
        }

        val totalMs = decadeDurations.values.sum().coerceAtLeast(1L)
        val multiDecades = decadeDurations.values.count { it.toDouble() / totalMs >= 0.20 }
        val spanYears = if (decadeDurations.keys.size >= 2) {
            (decadeDurations.keys.max() - decadeDurations.keys.min())
        } else {
            0
        }

        val weightedYear = musicAge.weightedReleaseYear
        val title = when {
            spanYears >= 30 && multiDecades >= 2 -> "Timeless Listener"
            multiDecades >= 3 -> "Era Hopper"
            weightedYear < 1985.0 -> "Vintage Vibes"
            weightedYear < 1990.0 -> "Retro Explorer"
            weightedYear < 2000.0 -> "90s Rewind"
            weightedYear < 2010.0 -> "2000s Time Traveller"
            weightedYear < 2019.0 -> "2010s Nostalgia"
            else -> "Modern Beat Explorer"
        }

        val messages = listOf(
            "Born in one era. Vibing in another.",
            "Your playlist has its own time machine.",
            "Good music has no expiry date.",
            "Different decades. Same vibe.",
            "Your playlist refuses to follow the calendar.",
            "Un playlist-ku time machine irukku pola!",
            "Paattu pazhasu illa, evergreen!",
        )
        return EraPersonality(
            title = title,
            message = messages[abs(seed) % messages.size],
        )
    }

    private fun comparisonLine(actualAge: Int, musicAge: Int): String {
        val delta = musicAge - actualAge
        return when {
            delta >= 12 -> "${delta} years older at heart musically — pure soul collector."
            delta >= 4 -> "${delta} years ahead musically — classic taste runs strong."
            delta <= -4 -> "${abs(delta)} years fresher musically — tuned into today's sound."
            else -> "Your music taste and calendar practically high-five."
        }
    }
}
