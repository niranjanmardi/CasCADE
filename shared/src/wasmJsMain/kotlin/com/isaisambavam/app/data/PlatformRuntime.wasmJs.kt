package com.isaisambavam.app.data

import io.ktor.client.HttpClient
import io.ktor.client.engine.js.Js
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.serialization.kotlinx.json.json
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.serialization.json.Json
import kotlin.coroutines.CoroutineContext
import kotlin.js.ExperimentalWasmJsInterop
import kotlin.math.roundToLong

@OptIn(ExperimentalWasmJsInterop::class)
@JsFun("() => Date.now()")
private external fun jsDateNow(): Double

@OptIn(ExperimentalWasmJsInterop::class)
@JsFun("() => (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()")
private external fun jsPerfNow(): Double

@OptIn(ExperimentalWasmJsInterop::class)
@JsFun("() => (typeof navigator !== 'undefined' && navigator.language) ? navigator.language : 'en'")
private external fun jsNavigatorLanguage(): String

@OptIn(ExperimentalWasmJsInterop::class)
@JsFun("(s) => s.normalize('NFD')")
private external fun jsNormalizeNfd(s: String): String

@OptIn(ExperimentalWasmJsInterop::class)
@JsFun("(ms) => { const d = new Date(ms); const p = (n, w) => String(n).padStart(w, '0'); return p(d.getHours(), 2) + ':' + p(d.getMinutes(), 2) + ':' + p(d.getSeconds(), 2) + '.' + p(d.getMilliseconds(), 3); }")
private external fun jsFormatClock(ms: Double): String

actual val ioDispatcher: CoroutineDispatcher = Dispatchers.Default

actual fun epochTimeMillis(): Long = jsDateNow().toLong()

private val originMs = jsPerfNow()

actual fun monotonicMillis(): Long = (jsPerfNow() - originMs).roundToLong().coerceAtLeast(0L)

actual fun monotonicNanos(): Long = (jsPerfNow() * 1_000_000.0).roundToLong()

actual fun systemLocaleTag(): String = jsNavigatorLanguage()

private val COMBINING_MARKS = Regex("[\\u0300-\\u036f]+")

actual fun stripDiacritics(raw: String): String =
    jsNormalizeNfd(raw).replace(COMBINING_MARKS, "")

actual fun formatOneDecimal(value: Float): String {
    val sign = if (value < 0f) "-" else ""
    val absScaled = (kotlin.math.abs(value) * 10f).roundToLong()
    val whole = absScaled / 10L
    val tenths = absScaled % 10L
    return "$sign$whole.$tenths"
}

actual fun formatExactMegahertz(hz: Int): String? {
    if (hz < 1_000_000) return null
    val whole = hz / 1_000_000
    val rem = (hz % 1_000_000).toString().padStart(6, '0').trimEnd('0')
    return if (rem.isEmpty()) "$whole MHz" else "$whole.$rem MHz"
}

actual fun formatClockTime(epochMs: Long): String = jsFormatClock(epochMs.toDouble())

actual fun platformLanguageDisplayName(code: String, inLocaleTag: String): String? = null

actual fun codePointToString(codePoint: Int): String? {
    if (codePoint !in 0..0x10FFFF || (codePoint in 0xD800..0xDFFF)) return null
    return if (codePoint <= 0xFFFF) {
        codePoint.toChar().toString()
    } else {
        val offset = codePoint - 0x10000
        val high = ((offset ushr 10) + 0xD800).toChar()
        val low = ((offset and 0x3FF) + 0xDC00).toChar()
        charArrayOf(high, low).concatToString()
    }
}

actual fun createPlatformHttpClient(timeoutMs: Long): HttpClient = HttpClient(Js) {
    install(HttpTimeout) {
        requestTimeoutMillis = timeoutMs
    }
    install(ContentNegotiation) {
        json(Json { ignoreUnknownKeys = true; isLenient = true })
    }
}

actual class PlatformLock {
    actual fun <T> withLock(block: () -> T): T = block()
}

actual class PlatformMap<K, V> {
    private val backing = LinkedHashMap<K, V>()
    actual val size: Int get() = backing.size
    actual operator fun get(key: K): V? = backing[key]
    actual operator fun set(key: K, value: V) {
        backing[key] = value
    }
    actual fun put(key: K, value: V): V? = backing.put(key, value)
    actual fun remove(key: K): V? = backing.remove(key)
    actual fun getOrPut(key: K, defaultValue: () -> V): V = backing.getOrPut(key, defaultValue)
    actual fun clear() = backing.clear()
    actual fun containsKey(key: K): Boolean = backing.containsKey(key)
}

actual class PlatformAtomicLong actual constructor(initial: Long) {
    private var value = initial
    actual fun get(): Long = value
    actual fun incrementAndGet(): Long {
        value += 1L
        return value
    }
}

actual class ScopedTrackContextHolder {
    private var tag: String? = null
    actual fun current(): String? = tag
    actual fun contextElement(value: String?): CoroutineContext {
        tag = value
        return EmptyTrackContextElement
    }
}
