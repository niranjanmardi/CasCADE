package com.isaisambavam.app.data

import kotlin.concurrent.Volatile

/**
 * Milliseconds on a monotonic clock. The phone installs
 * `SystemClock.elapsedRealtime`, which keeps counting through deep sleep; desktop
 * and web keep each runtime's monotonic clock.
 */
object MonotonicClock {
    @Volatile
    var nowMs: () -> Long = { monotonicMillis() }
}
