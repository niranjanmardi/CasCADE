package com.isaisambavam.app.notifications

import android.content.Context
import android.content.SharedPreferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.time.Instant
import java.time.ZoneId
import java.time.ZonedDateTime
import java.util.concurrent.TimeUnit

enum class MusicMomentsFrequency(
    val intervalDays: Int,
    val minIntervalMs: Long,
) {
    DAILY(1, TimeUnit.HOURS.toMillis(20)),
    EVERY_TWO_DAYS(2, TimeUnit.HOURS.toMillis(44)),
    WEEKLY(7, TimeUnit.HOURS.toMillis(164)),
}

data class MusicMomentsState(
    val enabled: Boolean = false,
    val language: MusicMomentsLanguage = MusicMomentsLanguage.MIXED,
    val frequency: MusicMomentsFrequency = MusicMomentsFrequency.DAILY,
    val preferredHour: Int = 19,
    val preferredMinute: Int = 0,
    val quietHoursEnabled: Boolean = true,
    val quietStartHour: Int = 22,
    val quietEndHour: Int = 8,
    val lastNotifiedAtMs: Long = 0L,
    val lastMessageId: String? = null,
    val permissionDeclined: Boolean = false,
)

/**
 * SharedPreferences-backed state and pure scheduling/eligibility helpers
 * for ISAI Music Moments.
 */
object MusicMomentsPreferences {

    private const val PREF_NAME = "isaisambavam_music_moments"
    private const val KEY_ENABLED = "enabled"
    private const val KEY_LANGUAGE = "language"
    private const val KEY_FREQUENCY = "frequency"
    private const val KEY_PREFERRED_HOUR = "preferred_hour"
    private const val KEY_PREFERRED_MINUTE = "preferred_minute"
    private const val KEY_QUIET_HOURS_ENABLED = "quiet_hours_enabled"
    private const val KEY_QUIET_START_HOUR = "quiet_start_hour"
    private const val KEY_QUIET_END_HOUR = "quiet_end_hour"
    private const val KEY_LAST_NOTIFIED_AT = "last_notified_at_ms"
    private const val KEY_LAST_MESSAGE_ID = "last_message_id"
    private const val KEY_PERMISSION_DECLINED = "permission_declined"

    private lateinit var prefs: SharedPreferences

    private val _state = MutableStateFlow(MusicMomentsState())
    val state: StateFlow<MusicMomentsState> = _state.asStateFlow()

    @Synchronized
    fun init(context: Context) {
        if (!this::prefs.isInitialized) {
            prefs = context.applicationContext.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
        }
        _state.value = readState()
    }

    private fun readState(): MusicMomentsState {
        if (!this::prefs.isInitialized) return MusicMomentsState()
        val language = runCatching {
            MusicMomentsLanguage.valueOf(prefs.getString(KEY_LANGUAGE, null) ?: MusicMomentsLanguage.MIXED.name)
        }.getOrDefault(MusicMomentsLanguage.MIXED)
        val frequency = runCatching {
            MusicMomentsFrequency.valueOf(prefs.getString(KEY_FREQUENCY, null) ?: MusicMomentsFrequency.DAILY.name)
        }.getOrDefault(MusicMomentsFrequency.DAILY)
        return MusicMomentsState(
            enabled = prefs.getBoolean(KEY_ENABLED, false),
            language = language,
            frequency = frequency,
            preferredHour = prefs.getInt(KEY_PREFERRED_HOUR, 19).coerceIn(0, 23),
            preferredMinute = prefs.getInt(KEY_PREFERRED_MINUTE, 0).coerceIn(0, 59),
            quietHoursEnabled = prefs.getBoolean(KEY_QUIET_HOURS_ENABLED, true),
            quietStartHour = prefs.getInt(KEY_QUIET_START_HOUR, 22).coerceIn(0, 23),
            quietEndHour = prefs.getInt(KEY_QUIET_END_HOUR, 8).coerceIn(0, 23),
            lastNotifiedAtMs = prefs.getLong(KEY_LAST_NOTIFIED_AT, 0L),
            lastMessageId = prefs.getString(KEY_LAST_MESSAGE_ID, null),
            permissionDeclined = prefs.getBoolean(KEY_PERMISSION_DECLINED, false),
        )
    }

    private fun update(transform: (MusicMomentsState) -> MusicMomentsState) {
        val next = transform(_state.value)
        _state.value = next
        if (!this::prefs.isInitialized) return
        prefs.edit()
            .putBoolean(KEY_ENABLED, next.enabled)
            .putString(KEY_LANGUAGE, next.language.name)
            .putString(KEY_FREQUENCY, next.frequency.name)
            .putInt(KEY_PREFERRED_HOUR, next.preferredHour)
            .putInt(KEY_PREFERRED_MINUTE, next.preferredMinute)
            .putBoolean(KEY_QUIET_HOURS_ENABLED, next.quietHoursEnabled)
            .putInt(KEY_QUIET_START_HOUR, next.quietStartHour)
            .putInt(KEY_QUIET_END_HOUR, next.quietEndHour)
            .putLong(KEY_LAST_NOTIFIED_AT, next.lastNotifiedAtMs)
            .putString(KEY_LAST_MESSAGE_ID, next.lastMessageId)
            .putBoolean(KEY_PERMISSION_DECLINED, next.permissionDeclined)
            .apply()
    }

    fun setEnabled(enabled: Boolean) = update {
        it.copy(enabled = enabled, permissionDeclined = if (enabled) false else it.permissionDeclined)
    }

    fun setLanguage(language: MusicMomentsLanguage) = update { it.copy(language = language) }

    fun setFrequency(frequency: MusicMomentsFrequency) = update { it.copy(frequency = frequency) }

    fun setPreferredTime(hour: Int, minute: Int) = update {
        it.copy(preferredHour = hour.coerceIn(0, 23), preferredMinute = minute.coerceIn(0, 59))
    }

    fun setQuietHoursEnabled(enabled: Boolean) = update { it.copy(quietHoursEnabled = enabled) }

    fun setQuietHours(startHour: Int, endHour: Int) = update {
        it.copy(quietStartHour = startHour.coerceIn(0, 23), quietEndHour = endHour.coerceIn(0, 23))
    }

    fun markPermissionDeclined() = update { it.copy(enabled = false, permissionDeclined = true) }

    fun recordNotified(messageId: String, timestampMs: Long = System.currentTimeMillis()) = update {
        it.copy(lastMessageId = messageId, lastNotifiedAtMs = timestampMs)
    }

    /**
     * Returns true if [hour] (0..23) falls inside [quietStartHour, quietEndHour).
     * Supports wrap-around overnight spans (e.g. 22 -> 8) and same-day spans (e.g. 13 -> 15).
     */
    fun isInQuietHours(
        hour: Int,
        quietHoursEnabled: Boolean,
        quietStartHour: Int,
        quietEndHour: Int,
    ): Boolean {
        if (!quietHoursEnabled) return false
        val h = hour.coerceIn(0, 23)
        val start = quietStartHour.coerceIn(0, 23)
        val end = quietEndHour.coerceIn(0, 23)
        if (start == end) return false
        return if (start < end) {
            h in start until end
        } else {
            h >= start || h < end
        }
    }

    /**
     * Decides whether a worker run at [nowEpochMs] / [currentHour] is allowed to display
     * a scheduled notification without bursting or interrupting playback.
     */
    fun shouldNotifyNow(
        nowEpochMs: Long,
        currentHour: Int,
        currentState: MusicMomentsState,
        isPlaybackActive: Boolean,
    ): Boolean {
        if (!currentState.enabled) return false
        if (isPlaybackActive) return false
        if (
            isInQuietHours(
                hour = currentHour,
                quietHoursEnabled = currentState.quietHoursEnabled,
                quietStartHour = currentState.quietStartHour,
                quietEndHour = currentState.quietEndHour,
            )
        ) {
            return false
        }
        val elapsed = nowEpochMs - currentState.lastNotifiedAtMs
        return currentState.lastNotifiedAtMs <= 0L || elapsed >= currentState.frequency.minIntervalMs
    }

    /**
     * Computes an approximate non-negative initial delay in milliseconds toward the next
     * preferred window outside quiet hours, honoring [frequency] cadence.
     */
    fun computeInitialDelayMs(
        nowEpochMs: Long,
        currentState: MusicMomentsState,
        zoneId: ZoneId = ZoneId.systemDefault(),
    ): Long {
        val now = ZonedDateTime.ofInstant(Instant.ofEpochMilli(nowEpochMs), zoneId)
        var target = now
            .withHour(currentState.preferredHour.coerceIn(0, 23))
            .withMinute(currentState.preferredMinute.coerceIn(0, 59))
            .withSecond(0)
            .withNano(0)

        // Ensure first scheduled trigger waits at least for the next upcoming preferred window
        if (!target.isAfter(now.plusMinutes(1))) {
            target = target.plusDays(1)
        }
        if (currentState.lastNotifiedAtMs > 0L) {
            val earliestNextMs = currentState.lastNotifiedAtMs + currentState.frequency.minIntervalMs
            while (target.toInstant().toEpochMilli() < earliestNextMs) {
                target = target.plusDays(1)
            }
        }
        var guard = 0
        while (
            guard < 24 &&
            isInQuietHours(
                hour = target.hour,
                quietHoursEnabled = currentState.quietHoursEnabled,
                quietStartHour = currentState.quietStartHour,
                quietEndHour = currentState.quietEndHour,
            )
        ) {
            target = target.plusHours(1).withMinute(0)
            guard++
        }
        return (target.toInstant().toEpochMilli() - nowEpochMs).coerceAtLeast(TimeUnit.MINUTES.toMillis(5))
    }
}
