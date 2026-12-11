package com.isaisambavam.app.data

import io.ktor.client.HttpClient
import kotlinx.coroutines.CoroutineDispatcher
import kotlin.coroutines.AbstractCoroutineContextElement
import kotlin.coroutines.CoroutineContext

/** Constants shared between repositories and shared UI without pulling JVM networking. */
object LibraryConstants {
    const val PLAYLISTS_SHELF = "Playlists"
}

/** Dispatcher suitable for network/blocking work on the current target. */
expect val ioDispatcher: CoroutineDispatcher

/** Epoch wall-clock time in milliseconds. */
expect fun epochTimeMillis(): Long

/** Monotonic milliseconds since process/session start. */
expect fun monotonicMillis(): Long

/** Monotonic nanoseconds since process/session start. */
expect fun monotonicNanos(): Long

/** Current platform BCP-47 locale tag. */
expect fun systemLocaleTag(): String

/** NFD unicode decomposition with combining diacritical marks stripped. */
expect fun stripDiacritics(raw: String): String

/** Single-decimal formatting using root/invariant decimal separator `.`. */
expect fun formatOneDecimal(value: Float): String

/** Exact decimal MHz formatting for rates >= 1,000,000 Hz, null otherwise. */
expect fun formatExactMegahertz(hz: Int): String?

/** `HH:mm:ss.SSS` formatting for a wall-clock timestamp. */
expect fun formatClockTime(epochMs: Long): String

/** Localized display name of [code] in [inLocaleTag], or null/blank when unknown. */
expect fun platformLanguageDisplayName(code: String, inLocaleTag: String): String?

/** Converts a Unicode code point to a String, returning null when invalid. */
expect fun codePointToString(codePoint: Int): String?

/** Creates a target-appropriate Ktor [HttpClient] with [timeoutMs] request timeout. */
expect fun createPlatformHttpClient(timeoutMs: Long = 10_000L): HttpClient

/** Lightweight mutex/lock wrapper across JVM and single-threaded JS/Wasm targets. */
expect class PlatformLock() {
    fun <T> withLock(block: () -> T): T
}

/** Thread-safe on JVM / plain LinkedHashMap on Wasm map abstraction. */
expect class PlatformMap<K, V>() {
    val size: Int
    operator fun get(key: K): V?
    operator fun set(key: K, value: V)
    fun put(key: K, value: V): V?
    fun remove(key: K): V?
    fun getOrPut(key: K, defaultValue: () -> V): V
    fun clear()
    fun containsKey(key: K): Boolean
}

/** Atomic Long counter across JVM and Wasm. */
expect class PlatformAtomicLong(initial: Long = 0L) {
    fun get(): Long
    fun incrementAndGet(): Long
}

/** Coroutine context element holding per-track diagnostic tag across dispatchers. */
expect class ScopedTrackContextHolder() {
    fun current(): String?
    fun contextElement(value: String?): CoroutineContext
}

private object EmptyTrackContextKey : CoroutineContext.Key<AbstractCoroutineContextElement>

internal val EmptyTrackContextElement = object : AbstractCoroutineContextElement(EmptyTrackContextKey) {}
