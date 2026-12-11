package com.isaisambavam.app.data

import android.content.Context
import android.content.SharedPreferences
import com.isaisambavam.app.data.model.LikeStatus
import com.isaisambavam.app.data.model.Song
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import org.json.JSONArray
import org.json.JSONObject

/**
 * Local favourites store so liked songs persist on-device without a Google account.
 */
object LocalFavoritesStore {
    const val BROWSE_ID = "local:favorites"

    private const val PREF_NAME = "isaisambavam_local_favorites"
    private const val KEY_SONGS = "favorites_json"

    private lateinit var prefs: SharedPreferences

    private val _songs = MutableStateFlow<List<Song>>(emptyList())
    val songs: StateFlow<List<Song>> = _songs.asStateFlow()

    fun init(context: Context) {
        if (this::prefs.isInitialized) return
        prefs = context.applicationContext.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
        load()
    }

    private fun load() {
        if (!this::prefs.isInitialized) return
        val raw = prefs.getString(KEY_SONGS, null) ?: return
        runCatching {
            val array = JSONArray(raw)
            val list = ArrayList<Song>(array.length())
            for (i in 0 until array.length()) {
                val obj = array.getJSONObject(i)
                val videoId = obj.optString("videoId", "")
                if (videoId.isBlank()) continue
                list.add(
                    Song(
                        videoId = videoId,
                        title = obj.optString("title", ""),
                        artist = obj.optString("artist", ""),
                        thumbnailUrl = obj.optString("thumbnailUrl", null)
                            .takeIf { !it.isNullOrBlank() && it != "null" },
                        durationText = obj.optString("durationText", null)
                            .takeIf { !it.isNullOrBlank() && it != "null" },
                        artistId = obj.optString("artistId", null)
                            .takeIf { !it.isNullOrBlank() && it != "null" },
                        albumId = obj.optString("albumId", null)
                            .takeIf { !it.isNullOrBlank() && it != "null" },
                        albumName = obj.optString("albumName", null)
                            .takeIf { !it.isNullOrBlank() && it != "null" },
                        isVideo = obj.optBoolean("isVideo", false),
                    ),
                )
            }
            _songs.value = list
            LikeState.seedLiked(list.mapTo(HashSet()) { it.videoId })
        }
    }

    fun setFavorite(videoId: String, status: LikeStatus, song: Song? = null) {
        if (videoId.isBlank()) return
        val current = _songs.value
        val updated = if (status == LikeStatus.LIKE) {
            val entry = song ?: current.firstOrNull { it.videoId == videoId }
                ?: Song(videoId = videoId, title = videoId, artist = "", thumbnailUrl = null)
            listOf(entry) + current.filterNot { it.videoId == videoId }
        } else {
            current.filterNot { it.videoId == videoId }
        }
        if (updated == current) return
        _songs.value = updated
        persist(updated)
    }

    private fun persist(list: List<Song>) {
        if (!this::prefs.isInitialized) return
        runCatching {
            val array = JSONArray()
            for (song in list) {
                array.put(
                    JSONObject().apply {
                        put("videoId", song.videoId)
                        put("title", song.title)
                        put("artist", song.artist)
                        put("thumbnailUrl", song.thumbnailUrl)
                        put("durationText", song.durationText)
                        put("artistId", song.artistId)
                        put("albumId", song.albumId)
                        put("albumName", song.albumName)
                        put("isVideo", song.isVideo)
                    },
                )
            }
            prefs.edit().putString(KEY_SONGS, array.toString()).apply()
        }
    }
}
