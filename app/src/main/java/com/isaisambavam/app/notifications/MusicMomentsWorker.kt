package com.isaisambavam.app.notifications

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import java.time.ZonedDateTime
import java.util.concurrent.TimeUnit

/**
 * WorkManager worker that posts occasional ISAI Music Moments notifications
 * while honoring quiet hours, frequency caps, playback state, and opt-in settings.
 */
class MusicMomentsWorker(
    appContext: Context,
    params: WorkerParameters,
) : CoroutineWorker(appContext, params) {

    override suspend fun doWork(): Result {
        MusicMomentsPreferences.init(applicationContext)
        val state = MusicMomentsPreferences.state.value
        if (!state.enabled) {
            MusicMomentsScheduler.cancel(applicationContext)
            return Result.success()
        }
        val nowMs = System.currentTimeMillis()
        val currentHour = ZonedDateTime.now().hour
        if (
            !MusicMomentsPreferences.shouldNotifyNow(
                nowEpochMs = nowMs,
                currentHour = currentHour,
                currentState = state,
                isPlaybackActive = ActivePlaybackState.isPlaying,
            )
        ) {
            return Result.success()
        }
        val message = MusicMessageProvider.selectNextMessage(
            language = state.language,
            lastMessageId = state.lastMessageId,
        )
        if (MusicMomentsNotifier.showNotification(applicationContext, message.text)) {
            MusicMomentsPreferences.recordNotified(message.id, nowMs)
        }
        return Result.success()
    }
}

/**
 * Schedules and cancels unique periodic WorkManager jobs for ISAI Music Moments.
 */
object MusicMomentsScheduler {
    const val WORK_NAME = "isai_music_moments_periodic"

    fun sync(context: Context, replaceExisting: Boolean = false) {
        MusicMomentsPreferences.init(context)
        val state = MusicMomentsPreferences.state.value
        if (!state.enabled) {
            cancel(context)
            return
        }
        val initialDelayMs = MusicMomentsPreferences.computeInitialDelayMs(
            nowEpochMs = System.currentTimeMillis(),
            currentState = state,
        )
        val repeatDays = state.frequency.intervalDays.toLong().coerceAtLeast(1L)
        val request = PeriodicWorkRequestBuilder<MusicMomentsWorker>(
            repeatInterval = repeatDays,
            repeatIntervalTimeUnit = TimeUnit.DAYS,
            flexTimeInterval = 2L,
            flexTimeIntervalUnit = TimeUnit.HOURS,
        )
            .setInitialDelay(initialDelayMs, TimeUnit.MILLISECONDS)
            .addTag(WORK_NAME)
            .build()

        val policy = if (replaceExisting) {
            ExistingPeriodicWorkPolicy.UPDATE
        } else {
            ExistingPeriodicWorkPolicy.KEEP
        }
        runCatching {
            WorkManager.getInstance(context.applicationContext)
                .enqueueUniquePeriodicWork(WORK_NAME, policy, request)
        }
    }

    fun cancel(context: Context) {
        runCatching {
            WorkManager.getInstance(context.applicationContext).cancelUniqueWork(WORK_NAME)
        }
    }
}
