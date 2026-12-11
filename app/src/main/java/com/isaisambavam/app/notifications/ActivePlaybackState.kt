package com.isaisambavam.app.notifications

/**
 * Lightweight in-process indicator of active audio playback.
 * Updated by PlaybackService so Music Moments notifications avoid interrupting active listening
 * without binding a MediaController or starting a service.
 */
object ActivePlaybackState {
    @Volatile
    var isPlaying: Boolean = false
}
