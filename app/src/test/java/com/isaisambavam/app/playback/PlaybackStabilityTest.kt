package com.isaisambavam.app.playback

import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.datasource.DataSpec
import androidx.media3.datasource.HttpDataSource
import com.isaisambavam.app.data.model.PlaybackSourceType
import com.isaisambavam.app.data.model.Song
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.IOException

class PlaybackStabilityTest {

    @Test
    fun `1 normal song playback reports buffering progress as advancing`() {
        assertEquals("IDLE", PlaybackRecoveryPolicy.stateName(Player.STATE_IDLE))
        assertEquals("BUFFERING", PlaybackRecoveryPolicy.stateName(Player.STATE_BUFFERING))
        assertEquals("READY", PlaybackRecoveryPolicy.stateName(Player.STATE_READY))
        assertEquals("ENDED", PlaybackRecoveryPolicy.stateName(Player.STATE_ENDED))

        val decision = PlaybackRecoveryPolicy.evaluateBufferingStall(
            elapsedBufferingMs = 30_000L,
            currentBufferedMs = 12_500L,
            lastBufferedMs = 8_000L,
            currentPositionMs = 4_000L,
            lastPositionMs = 4_000L,
            stallTimeoutMs = 25_000L,
        )
        assertEquals(PlaybackRecoveryPolicy.StallDecision.ADVANCING, decision)
    }

    @Test
    fun `2 stream interruption mid-playback detects stall after timeout`() {
        val waiting = PlaybackRecoveryPolicy.evaluateBufferingStall(
            elapsedBufferingMs = 10_000L,
            currentBufferedMs = 45_000L,
            lastBufferedMs = 45_000L,
            currentPositionMs = 44_900L,
            lastPositionMs = 44_900L,
            stallTimeoutMs = 25_000L,
        )
        assertEquals(PlaybackRecoveryPolicy.StallDecision.WAITING, waiting)

        val stalled = PlaybackRecoveryPolicy.evaluateBufferingStall(
            elapsedBufferingMs = 25_000L,
            currentBufferedMs = 45_000L,
            lastBufferedMs = 45_000L,
            currentPositionMs = 44_900L,
            lastPositionMs = 44_900L,
            stallTimeoutMs = 25_000L,
        )
        assertEquals(PlaybackRecoveryPolicy.StallDecision.STALLED, stalled)
    }

    @Test
    fun `3 expired stream URL extracts HTTP status and redacts signed query tokens`() {
        val unsafeClass = Class.forName("sun.misc.Unsafe")
        val unsafe = unsafeClass.getDeclaredField("theUnsafe").apply { isAccessible = true }.get(null)
        val allocate = unsafeClass.getMethod("allocateInstance", Class::class.java)
        val spec = allocate.invoke(unsafe, DataSpec::class.java) as DataSpec
        val httpEx = HttpDataSource.InvalidResponseCodeException(
            403,
            "Forbidden",
            IOException("403"),
            emptyMap(),
            spec,
            ByteArray(0),
        )
        val wrapped = RuntimeException("loader failed", httpEx)

        assertEquals(403, PlaybackRecoveryPolicy.extractHttpStatusCode(wrapped))
        assertTrue(PlaybackRecoveryPolicy.isRefusalHttpStatus(403))
        assertTrue(PlaybackRecoveryPolicy.isRefusalHttpStatus(410))
        assertTrue(PlaybackRecoveryPolicy.isRefusalHttpStatus(401))
        assertFalse(PlaybackRecoveryPolicy.isRefusalHttpStatus(503))

        val formatted = PlaybackRecoveryPolicy.formatPlaybackError(
            PlaybackException.ERROR_CODE_IO_BAD_HTTP_STATUS,
            "ERROR_CODE_IO_BAD_HTTP_STATUS",
            403,
        )
        assertTrue(formatted.contains("HTTP 403"))

        val redacted = PlaybackRecoveryPolicy.redactUrlForLog(
            "https://rr2---sn-4g5ednsd.googlevideo.com/videoplayback?expire=1790000&sig=SECRET_TOKEN&n=XYZ",
        )
        assertEquals("https://rr2---sn-4g5ednsd.googlevideo.com/videoplayback", redacted)
        assertFalse(redacted.contains("SECRET_TOKEN"))
        assertFalse(redacted.contains("expire="))
    }

    @Test
    fun `4 network disconnect and reconnect formatting and recovery gate`() {
        val offlineMsg = PlaybackRecoveryPolicy.formatPlaybackError(
            PlaybackException.ERROR_CODE_IO_NETWORK_CONNECTION_FAILED,
            "ERROR_CODE_IO_NETWORK_CONNECTION_FAILED",
            null,
        )
        assertTrue(offlineMsg.contains("Connection lost"))

        val timeoutMsg = PlaybackRecoveryPolicy.formatPlaybackError(
            PlaybackException.ERROR_CODE_IO_NETWORK_CONNECTION_TIMEOUT,
            "ERROR_CODE_IO_NETWORK_CONNECTION_TIMEOUT",
            null,
        )
        assertTrue(timeoutMsg.contains("timed out"))

        // Offline stop lands in STATE_IDLE; reconnecting prepares cleanly when items exist.
        assertTrue(
            PlaybackRecoveryPolicy.shouldPrepareOnManualTransport(
                playbackState = Player.STATE_IDLE,
                hasError = true,
                mediaItemCount = 3,
            ),
        )
    }

    @Test
    fun `5 next after playback failure triggers prepare from IDLE and error states`() {
        assertTrue(
            PlaybackRecoveryPolicy.shouldPrepareOnManualTransport(
                playbackState = Player.STATE_IDLE,
                hasError = false,
                mediaItemCount = 5,
            ),
        )
        assertTrue(
            PlaybackRecoveryPolicy.shouldPrepareOnManualTransport(
                playbackState = Player.STATE_BUFFERING,
                hasError = true,
                mediaItemCount = 5,
            ),
        )
    }

    @Test
    fun `6 previous after playback failure triggers prepare from IDLE`() {
        assertTrue(
            PlaybackRecoveryPolicy.shouldPrepareOnManualTransport(
                playbackState = Player.STATE_IDLE,
                hasError = true,
                mediaItemCount = 2,
            ),
        )
        assertFalse(
            PlaybackRecoveryPolicy.shouldPrepareOnManualTransport(
                playbackState = Player.STATE_IDLE,
                hasError = true,
                mediaItemCount = 0,
            ),
        )
    }

    @Test
    fun `7 rapid next button presses invalidate stale async recovery operations`() {
        val guard = PlaybackRecoveryPolicy.StaleOperationGuard()
        val firstRecovery = guard.nextToken()
        assertTrue(guard.isCurrent(firstRecovery))

        // Listener rapidly hits Next twice while recovery #1 was delayed.
        guard.invalidate()
        guard.invalidate()
        assertFalse(guard.isCurrent(firstRecovery))

        val latest = guard.nextToken()
        assertTrue(guard.isCurrent(latest))
    }

    @Test
    fun `8 queue synchronization keeps index bounded and context queue ordered`() {
        val songs = listOf(
            Song(videoId = "id1", title = "Song 1", artist = "Artist 1", thumbnailUrl = null),
            Song(videoId = "id2", title = "Song 2", artist = "Artist 2", thumbnailUrl = null),
            Song(videoId = "id3", title = "Song 3", artist = "Artist 3", thumbnailUrl = null),
        )
        val built = QueueCoordinator.buildContextQueue(
            currentTimeline = emptyList(),
            currentIndex = 0,
            newContextSongs = songs,
            selectedIndex = 1,
            contextSource = QueueSource("Home", PlaybackSourceType.HOME),
        )
        assertEquals(3, built.timeline.size)
        assertEquals(1, built.startIndex)
        assertEquals("id2", built.timeline[built.startIndex].videoId)
        assertEquals(2, safeCurrentIndex(current = 99, count = built.timeline.size))
    }

    @Test
    fun `9 background playback safe empty-playlist handling and clean state defaults`() {
        val state = PlayerState()
        assertNull(state.error)
        assertEquals(Player.STATE_IDLE, state.playbackState)
        assertFalse(state.isLoading)
        assertFalse(
            PlaybackRecoveryPolicy.shouldPrepareOnManualTransport(
                playbackState = state.playbackState,
                hasError = false,
                mediaItemCount = 0,
            ),
        )
    }

    @Test
    fun `10 player recovery clears stall once healthy ready state resumes`() {
        assertFalse(
            PlaybackRecoveryPolicy.shouldPrepareOnManualTransport(
                playbackState = Player.STATE_READY,
                hasError = false,
                mediaItemCount = 4,
            ),
        )
        val resumed = PlaybackRecoveryPolicy.evaluateBufferingStall(
            elapsedBufferingMs = 40_000L,
            currentBufferedMs = 20_000L,
            lastBufferedMs = 15_000L,
            currentPositionMs = 12_000L,
            lastPositionMs = 10_000L,
            stallTimeoutMs = 25_000L,
        )
        assertEquals(PlaybackRecoveryPolicy.StallDecision.ADVANCING, resumed)
    }
}
