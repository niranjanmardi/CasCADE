package com.isaisambavam.app.notifications

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.ZoneOffset
import java.time.ZonedDateTime
import java.util.concurrent.TimeUnit
import kotlin.random.Random

class MusicMomentsTest {

    @Test
    fun messagePoolsContainExpectedEnglishAndTanglishCounts() {
        assertEquals(12, MusicMessageProvider.englishMessages.size)
        assertEquals(10, MusicMessageProvider.tanglishMessages.size)
        assertEquals(22, MusicMessageProvider.messagesFor(MusicMomentsLanguage.MIXED).size)
    }

    @Test
    fun selectNextMessageAvoidsImmediateRepeat() {
        val first = MusicMessageProvider.englishMessages.first()
        repeat(25) { seed ->
            val picked = MusicMessageProvider.selectNextMessage(
                language = MusicMomentsLanguage.ENGLISH,
                lastMessageId = first.id,
                random = Random(seed),
            )
            assertNotEquals(first.id, picked.id)
        }
    }

    @Test
    fun quietHoursHandlesOvernightAndSameDaySpans() {
        assertTrue(MusicMomentsPreferences.isInQuietHours(22, true, 22, 8))
        assertTrue(MusicMomentsPreferences.isInQuietHours(23, true, 22, 8))
        assertTrue(MusicMomentsPreferences.isInQuietHours(0, true, 22, 8))
        assertTrue(MusicMomentsPreferences.isInQuietHours(7, true, 22, 8))
        assertFalse(MusicMomentsPreferences.isInQuietHours(8, true, 22, 8))
        assertFalse(MusicMomentsPreferences.isInQuietHours(19, true, 22, 8))

        assertTrue(MusicMomentsPreferences.isInQuietHours(13, true, 13, 15))
        assertFalse(MusicMomentsPreferences.isInQuietHours(15, true, 13, 15))
        assertFalse(MusicMomentsPreferences.isInQuietHours(23, false, 22, 8))
    }

    @Test
    fun shouldNotifyNowRespectsOptInPlaybackQuietHoursAndFrequency() {
        val now = 1_800_000_000_000L
        val defaultDisabled = MusicMomentsState()
        assertFalse(MusicMomentsPreferences.shouldNotifyNow(now, 19, defaultDisabled, isPlaybackActive = false))

        val enabled = MusicMomentsState(
            enabled = true,
            quietHoursEnabled = true,
            quietStartHour = 22,
            quietEndHour = 8,
            frequency = MusicMomentsFrequency.DAILY,
        )
        assertTrue(MusicMomentsPreferences.shouldNotifyNow(now, 19, enabled, isPlaybackActive = false))
        assertFalse(MusicMomentsPreferences.shouldNotifyNow(now, 19, enabled, isPlaybackActive = true))
        assertFalse(MusicMomentsPreferences.shouldNotifyNow(now, 23, enabled, isPlaybackActive = false))

        val recentlyNotified = enabled.copy(lastNotifiedAtMs = now - TimeUnit.HOURS.toMillis(6))
        assertFalse(MusicMomentsPreferences.shouldNotifyNow(now, 19, recentlyNotified, isPlaybackActive = false))

        val eligibleWeekly = enabled.copy(
            frequency = MusicMomentsFrequency.WEEKLY,
            lastNotifiedAtMs = now - TimeUnit.DAYS.toMillis(7),
        )
        assertTrue(MusicMomentsPreferences.shouldNotifyNow(now, 19, eligibleWeekly, isPlaybackActive = false))
    }

    @Test
    fun computeInitialDelayMovesOutOfQuietHours() {
        val now = ZonedDateTime.of(2026, 12, 11, 22, 30, 0, 0, ZoneOffset.UTC).toInstant().toEpochMilli()
        val state = MusicMomentsState(
            enabled = true,
            preferredHour = 23,
            preferredMinute = 0,
            quietHoursEnabled = true,
            quietStartHour = 22,
            quietEndHour = 8,
        )
        val delayMs = MusicMomentsPreferences.computeInitialDelayMs(now, state, ZoneOffset.UTC)
        // 22:30 UTC advancing to 08:00 UTC next morning is 9.5 hours.
        assertEquals(TimeUnit.MINUTES.toMillis(570), delayMs)
    }
}
