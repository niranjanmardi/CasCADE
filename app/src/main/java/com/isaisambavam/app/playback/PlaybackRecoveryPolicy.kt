package com.isaisambavam.app.playback

import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.datasource.HttpDataSource
import java.util.concurrent.atomic.AtomicLong

/**
 * Pure policy helpers and diagnostics utilities for stream recovery, buffering
 * stall detection, and safe manual transport transitions.
 */
internal object PlaybackRecoveryPolicy {

    /**
     * HTTP status codes that indicate a signed URL has expired, been refused,
     * or points to a missing resource and should fail fast to fresh stream resolution
     * rather than retrying the same URL inside Media3.
     */
    private val REFUSAL_HTTP_CODES = setOf(401, 403, 404, 410, 416)

    enum class StallDecision {
        /** Buffer is actively advancing; keep waiting. */
        ADVANCING,
        /** Buffer hasn't moved yet, still within stall timeout. */
        WAITING,
        /** No buffer or playhead progress past [stallTimeoutMs]; recover. */
        STALLED,
    }

    /** Whether HTTP status [code] means the resolved URL itself is dead/refused. */
    fun isRefusalHttpStatus(code: Int): Boolean = code in REFUSAL_HTTP_CODES

    /** Extracts an HTTP status code from [error] or its cause chain, if any. */
    fun extractHttpStatusCode(error: Throwable?, maxDepth: Int = 8): Int? {
        var cause = error
        var depth = 0
        while (cause != null && depth++ < maxDepth) {
            if (cause is HttpDataSource.InvalidResponseCodeException) {
                return cause.responseCode
            }
            cause = cause.cause?.takeIf { it !== cause }
        }
        return null
    }

    /** True when the player should be prepared on a user Next/Previous/Seek/Play action. */
    fun shouldPrepareOnManualTransport(
        playbackState: Int,
        hasError: Boolean,
        mediaItemCount: Int,
    ): Boolean = mediaItemCount > 0 && (playbackState == Player.STATE_IDLE || hasError)

    /** Evaluates whether `STATE_BUFFERING` is making progress or has stalled. */
    fun evaluateBufferingStall(
        elapsedBufferingMs: Long,
        currentBufferedMs: Long,
        lastBufferedMs: Long,
        currentPositionMs: Long,
        lastPositionMs: Long,
        stallTimeoutMs: Long,
    ): StallDecision {
        if (currentBufferedMs > lastBufferedMs || currentPositionMs > lastPositionMs) {
            return StallDecision.ADVANCING
        }
        return if (elapsedBufferingMs >= stallTimeoutMs) {
            StallDecision.STALLED
        } else {
            StallDecision.WAITING
        }
    }

    /** Human-readable error label for UI notices without exposing raw URLs or tokens. */
    fun formatPlaybackError(
        errorCode: Int,
        errorCodeName: String,
        httpStatus: Int? = null,
    ): String = when {
        httpStatus in REFUSAL_HTTP_CODES -> "Stream expired or refused (HTTP $httpStatus) — tap Play or Next"
        httpStatus != null -> "Stream error (HTTP $httpStatus) — tap Play or Next"
        errorCode == PlaybackException.ERROR_CODE_IO_NETWORK_CONNECTION_FAILED ->
            "Connection lost — waiting for network or tap Next"
        errorCode == PlaybackException.ERROR_CODE_IO_NETWORK_CONNECTION_TIMEOUT ->
            "Connection timed out — tap Play or Next"
        else -> "Playback error ($errorCodeName) — tap Play or Next"
    }

    /** Maps Media3 playback state integer to a concise diagnostic name. */
    fun stateName(playbackState: Int): String = when (playbackState) {
        Player.STATE_IDLE -> "IDLE"
        Player.STATE_BUFFERING -> "BUFFERING"
        Player.STATE_READY -> "READY"
        Player.STATE_ENDED -> "ENDED"
        else -> "UNKNOWN($playbackState)"
    }

    /**
     * Strips query parameters and fragments from [rawUrl] so signed tokens,
     * IP bindings, and auth secrets never reach logcat.
     */
    fun redactUrlForLog(rawUrl: String?): String {
        if (rawUrl.isNullOrBlank()) return "<empty>"
        val schemeEnd = rawUrl.indexOf("://")
        if (schemeEnd < 0) {
            return rawUrl.substringBefore('?').substringBefore('#').take(80)
        }
        val scheme = rawUrl.substring(0, schemeEnd)
        val rest = rawUrl.substring(schemeEnd + 3).substringBefore('?').substringBefore('#')
        val host = rest.substringBefore('/')
        val path = rest.substringAfter('/', missingDelimiterValue = "")
        val trimmedPath = if (path.isNotBlank()) "/${path.take(40)}" else ""
        return "$scheme://$host$trimmedPath"
    }

    /**
     * Monotonic token guard ensuring delayed recovery/resolve tasks cannot mutate
     * the player after a newer manual selection, skip, or recovery started.
     */
    class StaleOperationGuard {
        private val seq = AtomicLong(0L)

        fun nextToken(): Long = seq.incrementAndGet()

        fun invalidate(): Long = seq.incrementAndGet()

        fun isCurrent(token: Long): Boolean = seq.get() == token
    }
}
