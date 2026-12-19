package com.isaisambavam.app.data.personal

import com.isaisambavam.app.data.stats.ReplayPeriod
import com.isaisambavam.app.data.stats.ReplaySummary
import com.isaisambavam.app.data.stats.TrackEntry
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.LocalDate

class WrappedAnalyticsAndProfileTest {

    private fun sampleEntry(
        id: String,
        year: Int? = null,
        ms: Long = 120_000L,
        plays: Int = 1,
        album: String = "Original Album $id",
        lang: String? = "TA",
    ): TrackEntry = TrackEntry(
        id = id,
        title = "Song $id",
        artist = "Artist $id",
        art = null,
        artistId = null,
        albumId = null,
        album = album,
        ms = ms,
        plays = plays,
        releaseYear = year,
        lang = lang,
    )

    @Test
    fun musicAgeFormulaMatchesSpecificationExample() {
        val tracks = (1..10).map { i ->
            sampleEntry(id = "t$i", year = 2010, ms = 180_000L)
        }
        val yearMap = tracks.associate { it.id to 2010 }

        val result = WrappedAnalytics.calculateMusicAge(
            qualifiedTracks = tracks,
            validatedYearById = yearMap,
            currentYear = 2026,
        )

        assertTrue(result.eligible)
        assertEquals(2010.0, result.weightedReleaseYear!!, 0.001)
        assertEquals(16.0, result.averageSongAge!!, 0.001)
        assertEquals(34, result.musicAge)
        assertEquals(1.0f, result.coverageFraction, 0.001f)
    }

    @Test
    fun requiresAtLeastTenQualifiedTracksWithReliableYears() {
        val tracks = (1..9).map { i -> sampleEntry(id = "few$i", year = 2010) }
        val yearMap = tracks.associate { it.id to 2010 }

        val result = WrappedAnalytics.calculateMusicAge(
            qualifiedTracks = tracks,
            validatedYearById = yearMap,
            currentYear = 2026,
        )

        assertFalse(result.eligible)
        assertNull(result.musicAge)
        assertEquals(MusicAgeResult.INSUFFICIENT_DATA_MESSAGE, result.insufficientReason)
    }

    @Test
    fun rejectsRemasteredCompilationsAndInvalidReleaseYears() {
        assertNull(WrappedAnalytics.validateReleaseYear(null, "Album", "Song", 2026))
        assertNull(WrappedAnalytics.validateReleaseYear(1800, "Album", "Song", 2026))
        assertNull(WrappedAnalytics.validateReleaseYear(2030, "Album", "Song", 2026))
        assertNull(
            WrappedAnalytics.validateReleaseYear(2024, "90s Greatest Hits Remastered", "Classic Song", 2026),
        )
        assertEquals(
            1999,
            WrappedAnalytics.validateReleaseYear(1999, "Mudhalvan (Original Motion Picture Soundtrack)", "Shakalaka Baby", 2026),
        )
    }

    @Test
    fun comparisonRequiresUserEnteredAgeAndBuildsWrappedReport() {
        val entries = (1..10).map { i ->
            sampleEntry(id = "s$i", year = 2005, ms = 180_000L, plays = 2)
        }
        val emptySummary = ReplaySummary(
            period = ReplayPeriod.THIS_YEAR,
            label = "2026",
            totalMs = 1_800_000L,
            totalPlays = 20,
            songs = emptyList(),
            artists = emptyList(),
            albums = emptyList(),
            genres = emptyList(),
            hourOfDay = List(24) { 0L },
            busiestDay = "2026-06-15",
            busiestDayMs = 1_800_000L,
            distinctSongs = 10,
            distinctArtists = 10,
            distinctAlbums = 10,
            since = "2026-01",
        )

        val profileWithAge = PersonalProfileState(displayName = "Karthik", age = 18, hasProfile = true)
        val reportWithAge = WrappedAnalytics.computeFromInputs(
            period = WrappedPeriod.YEARLY,
            summary = emptySummary,
            trackEntries = entries,
            profile = profileWithAge,
            currentDate = LocalDate.of(2026, 6, 15),
        )
        assertNotNull(reportWithAge.ageComparison)
        assertEquals(18, reportWithAge.ageComparison!!.actualAge)
        assertEquals(39, reportWithAge.ageComparison!!.musicAge)
        assertEquals(21, reportWithAge.ageComparison!!.differenceYears)
        assertEquals(2000, reportWithAge.favouriteDecade)
        assertNotNull(reportWithAge.eraPersonality)

        val profileWithoutAge = PersonalProfileState(displayName = "Karthik", age = null, hasProfile = true)
        val reportWithoutAge = WrappedAnalytics.computeFromInputs(
            period = WrappedPeriod.YEARLY,
            summary = emptySummary,
            trackEntries = entries,
            profile = profileWithoutAge,
            currentDate = LocalDate.of(2026, 6, 15),
        )
        assertNull(reportWithoutAge.ageComparison)
        assertTrue(reportWithoutAge.musicAge.eligible)
    }

    @Test
    fun greetingUsesDynamicProfileNameWithoutHardcodedDeveloperName() {
        val namedGreeting = PersonalProfileStore.greetingForHome(
            state = PersonalProfileState(displayName = "Aarav", hasProfile = true),
            hourOfDay = 9,
            seed = 0,
        )
        assertTrue(namedGreeting.first.contains("Aarav"))
        assertFalse(namedGreeting.first.contains("Niranjan"))
        assertFalse(namedGreeting.second.contains("Niranjan"))

        val guestGreeting = PersonalProfileStore.greetingForHome(
            state = PersonalProfileState(displayName = "", hasProfile = false),
            hourOfDay = 19,
            seed = 1,
        )
        assertFalse(guestGreeting.first.contains("Niranjan"))
        assertFalse(guestGreeting.second.contains("Niranjan"))
    }

    @Test
    fun durationFormattingUsesReadableMinutesUnderOneHour() {
        assertEquals("1 minute", WrappedAnalytics.formatDurationReadable(1))
        assertEquals("28 minutes", WrappedAnalytics.formatDurationReadable(28))
        assertEquals("1 hour", WrappedAnalytics.formatDurationReadable(60))
        assertEquals("2 hours", WrappedAnalytics.formatDurationReadable(120))
        assertEquals("1 hr 28 min", WrappedAnalytics.formatDurationReadable(88))
        assertEquals("28m", WrappedAnalytics.formatDurationCompact(28))
        assertEquals("1h 28m", WrappedAnalytics.formatDurationCompact(88))
        assertEquals("<1m", WrappedAnalytics.formatTrackDurationShort(30_000L))
        assertEquals("3m", WrappedAnalytics.formatTrackDurationShort(180_000L))
        assertEquals("1 play", WrappedAnalytics.formatPlayCount(1))
        assertEquals("4 plays", WrappedAnalytics.formatPlayCount(4))
    }

    @Test
    fun musicAgeRemainsConstantAcrossRepeatedEvaluations() {
        val entries = (1..12).map { i ->
            sampleEntry(
                id = "c$i",
                year = if (i % 2 == 0) 2012 else 2004,
                ms = i * 90_000L,
                plays = i,
            )
        }
        val summary = ReplaySummary(
            period = ReplayPeriod.THIS_YEAR,
            label = "2026",
            totalMs = entries.sumOf { it.ms },
            totalPlays = entries.sumOf { it.plays },
            songs = emptyList(),
            artists = emptyList(),
            albums = emptyList(),
            genres = emptyList(),
            hourOfDay = List(24) { 0L },
            busiestDay = "2026-06-15",
            busiestDayMs = 300_000L,
            distinctSongs = entries.size,
            distinctArtists = entries.size,
            distinctAlbums = entries.size,
            since = "2026-01",
        )
        val profile = PersonalProfileState(displayName = "Listener", age = 24, hasProfile = true)
        val date = LocalDate.of(2026, 6, 15)

        val first = WrappedAnalytics.computeFromInputs(WrappedPeriod.YEARLY, summary, entries, profile, date)
        val second = WrappedAnalytics.computeFromInputs(WrappedPeriod.YEARLY, summary, entries, profile, date)

        assertTrue(first.musicAge.eligible)
        assertEquals(first.musicAge.musicAge, second.musicAge.musicAge)
        assertEquals(first.musicAge.averageSongAge, second.musicAge.averageSongAge)
        assertEquals(first.musicAge.weightedReleaseYear, second.musicAge.weightedReleaseYear)
        assertEquals(first.eraPersonality, second.eraPersonality)
    }
}
