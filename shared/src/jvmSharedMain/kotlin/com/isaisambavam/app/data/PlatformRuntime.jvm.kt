package com.isaisambavam.app.data

import io.ktor.client.HttpClient
import io.ktor.client.engine.okhttp.OkHttp
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.serialization.kotlinx.json.json
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.asContextElement
import kotlinx.serialization.json.Json
import java.math.BigDecimal
import java.text.Normalizer
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicLong
import kotlin.coroutines.CoroutineContext

actual val ioDispatcher: CoroutineDispatcher = Dispatchers.IO

private val originNanos = System.nanoTime()

actual fun epochTimeMillis(): Long = System.currentTimeMillis()

actual fun monotonicMillis(): Long = (System.nanoTime() - originNanos) / 1_000_000L

actual fun monotonicNanos(): Long = System.nanoTime()

actual fun systemLocaleTag(): String = Locale.getDefault().toLanguageTag()

private val COMBINING_MARKS = Regex("\\p{InCombiningDiacriticalMarks}+")

actual fun stripDiacritics(raw: String): String =
    Normalizer.normalize(raw, Normalizer.Form.NFD).replace(COMBINING_MARKS, "")

actual fun formatOneDecimal(value: Float): String = String.format(Locale.ROOT, "%.1f", value)

actual fun formatExactMegahertz(hz: Int): String? =
    if (hz < 1_000_000) null
    else BigDecimal(hz).movePointLeft(6).stripTrailingZeros().toPlainString() + " MHz"

private val CLOCK_FORMAT = ThreadLocal.withInitial { SimpleDateFormat("HH:mm:ss.SSS", Locale.US) }

actual fun formatClockTime(epochMs: Long): String = CLOCK_FORMAT.get().format(Date(epochMs))

actual fun platformLanguageDisplayName(code: String, inLocaleTag: String): String? {
    val locale = Locale.forLanguageTag(inLocaleTag)
    val platform = Locale.forLanguageTag(code).getDisplayName(locale)
    return platform.takeIf { it.isNotBlank() && !it.equals(code, ignoreCase = true) }
}

actual fun codePointToString(codePoint: Int): String? =
    if (Character.isValidCodePoint(codePoint)) String(Character.toChars(codePoint)) else null

actual fun createPlatformHttpClient(timeoutMs: Long): HttpClient = HttpClient(OkHttp) {
    engine {
        preconfigured = Http.client.newBuilder()
            .callTimeout(timeoutMs, TimeUnit.MILLISECONDS)
            .connectTimeout(minOf(3_000L, timeoutMs), TimeUnit.MILLISECONDS)
            .build()
    }
    install(HttpTimeout) {
        requestTimeoutMillis = timeoutMs
    }
    install(ContentNegotiation) {
        json(Json { ignoreUnknownKeys = true; isLenient = true })
    }
}

actual class PlatformLock {
    private val lock = Any()

    actual fun <T> withLock(block: () -> T): T = synchronized(lock, block)
}

actual class PlatformMap<K, V> {
    private val backing = ConcurrentHashMap<K, V>()
    actual val size: Int get() = backing.size
    actual operator fun get(key: K): V? = backing[key]
    actual operator fun set(key: K, value: V) {
        if (key != null && value != null) backing[key] = value
    }
    actual fun put(key: K, value: V): V? = backing.put(key, value)
    actual fun remove(key: K): V? = backing.remove(key)
    actual fun getOrPut(key: K, defaultValue: () -> V): V = backing.getOrPut(key, defaultValue)
    actual fun clear() = backing.clear()
    actual fun containsKey(key: K): Boolean = backing.containsKey(key)
}

actual class PlatformAtomicLong actual constructor(initial: Long) {
    private val backing = AtomicLong(initial)
    actual fun get(): Long = backing.get()
    actual fun incrementAndGet(): Long = backing.incrementAndGet()
}

actual class ScopedTrackContextHolder {
    private val local = ThreadLocal<String?>()
    actual fun current(): String? = local.get()
    actual fun contextElement(value: String?): CoroutineContext = local.asContextElement(value)
}
