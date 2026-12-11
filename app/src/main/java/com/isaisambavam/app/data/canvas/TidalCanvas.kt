package com.isaisambavam.app.data.canvas

import com.isaisambavam.app.data.DebugLog as Log
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import okhttp3.HttpUrl.Companion.toHttpUrl
import java.util.Locale

/**
 * Tidal's "video cover" — a square looping clip some albums ship instead of a
 * still sleeve.
 *
 * Read through the same public search endpoint Tidal's own embeddable player
 * uses, which needs no account: a track search returns the album object, the
 * album object carries a `videoCover` id, and that id expands into a fixed URL
 * on Tidal's CDN. Square and 1280px, so it drops into the sleeve without
 * cropping — the best-shaped source of the three.
 */
object TidalCanvas {

    private const val TAG = "TidalCanvas"

    // Unauthorized embedded client token removed before public distribution.
    fun search(title: String, artist: String, album: String?): CanvasArtwork? = null

    /**
     * The album's own video cover, for a release page rather than a track.
     *
     * Cheaper and more reliable than going via a track: the cover belongs to
     * the album in Tidal's model, so this asks for it directly instead of
     * finding a song that happens to sit on the right record.
     */
    fun searchAlbum(album: String, artist: String): CanvasArtwork? = null

    /** Exact on the name, and every credited artist we asked for present. */
    private fun isMatch(
        gotName: String,
        gotArtists: List<String>,
        wantName: String,
        wantArtist: String,
    ): Boolean {
        if (gotName.normalizeForMatch() != wantName.normalizeForMatch()) return false
        val wanted = splitArtists(wantArtist)
        val credited = gotArtists.map { it.normalizeForMatch() }.filter { it.isNotBlank() }
        if (wanted.isEmpty() || credited.isEmpty()) return false
        return wanted.all { want -> credited.any { it == want } }
    }

    /**
     * A cover id is five dash-separated segments that spell out its path on
     * the CDN. Anything shaped differently is a format we don't know how to
     * address, so treat it as no cover at all rather than build a 404.
     */
    internal fun coverUrl(id: String): String? {
        val parts = id.split("-")
        if (parts.size != 5) return null
        return "https://resources.tidal.com/videos/${parts.joinToString("/")}/1280x1280.mp4"
    }
}
