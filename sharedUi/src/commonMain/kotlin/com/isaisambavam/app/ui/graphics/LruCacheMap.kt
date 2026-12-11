package com.isaisambavam.app.ui.graphics

/**
 * Lightweight LRU map for Compose UI caches across JVM, Android, and WasmJs
 * (Kotlin/Wasm stdlib's `LinkedHashMap` does not expose `removeEldestEntry`).
 */
internal class LruCacheMap<K, V>(private val maxEntries: Int) {
    private val map = LinkedHashMap<K, V>()

    operator fun get(key: K): V? {
        val value = map.remove(key) ?: return null
        map[key] = value
        return value
    }

    operator fun set(key: K, value: V) {
        map.remove(key)
        map[key] = value
        while (map.size > maxEntries) {
            val eldest = map.entries.firstOrNull()?.key ?: break
            map.remove(eldest)
        }
    }
}
