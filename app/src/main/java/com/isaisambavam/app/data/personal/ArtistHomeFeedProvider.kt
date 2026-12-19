package com.isaisambavam.app.data.personal

import com.isaisambavam.app.data.YtMusicRepository
import com.isaisambavam.app.data.model.ArtistPage
import com.isaisambavam.app.data.model.ArtistRef
import com.isaisambavam.app.data.model.HomeShelf
import com.isaisambavam.app.data.model.SearchFilter
import com.isaisambavam.app.data.model.SearchResult
import com.isaisambavam.app.data.model.ShelfItem
import com.isaisambavam.app.data.model.ShelfLayout
import com.isaisambavam.app.data.model.Song
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit

/**
 * Builds personalized Home shelves from the user's selected favorite artists
 * using real catalog metadata (`artistLanding` and `YtMusicRepository.search`).
 */
object ArtistHomeFeedProvider {

    suspend fun resolveArtistRefs(artists: List<SelectedArtist>): List<ArtistRef> = coroutineScope {
        if (artists.isEmpty()) return@coroutineScope emptyList()
        val sem = Semaphore(4)
        artists.take(8).map { artist ->
            async {
                val browseId = artist.browseId?.takeIf { it.isNotBlank() }
                    ?: sem.withPermit {
                        runCatching {
                            YtMusicRepository.search(artist.name, SearchFilter.ARTISTS)
                                .getOrNull()
                                .orEmpty()
                                .filterIsInstance<SearchResult.Browse>()
                                .firstOrNull()
                                ?.item
                                ?.browseId
                        }.getOrNull()
                    }
                ArtistRef(name = artist.name, browseId = browseId)
            }
        }.awaitAll()
    }

    suspend fun fetchShelves(selectedArtists: List<SelectedArtist>): List<HomeShelf> = coroutineScope {
        val uniqueArtists = selectedArtists
            .filter { it.name.isNotBlank() }
            .distinctBy { it.name.trim().lowercase() }
        if (uniqueArtists.isEmpty()) return@coroutineScope emptyList()

        val focusArtists = uniqueArtists.take(5)
        val sem = Semaphore(4)

        val resolvedPairs = focusArtists.map { artist ->
            async {
                sem.withPermit {
                    val existingBrowseId = artist.browseId?.takeIf { it.isNotBlank() }
                    val searchedArtist = if (existingBrowseId == null) {
                        runCatching {
                            YtMusicRepository.search(artist.name, SearchFilter.ARTISTS)
                                .getOrNull()
                                .orEmpty()
                                .filterIsInstance<SearchResult.Browse>()
                                .firstOrNull()
                        }.getOrNull()
                    } else null
                    val browseId = existingBrowseId ?: searchedArtist?.item?.browseId
                    val updatedArtist = if (browseId != null && existingBrowseId == null) {
                        artist.copy(
                            id = browseId,
                            browseId = browseId,
                            thumbnailUrl = artist.thumbnailUrl ?: searchedArtist?.item?.thumbnailUrl,
                        )
                    } else {
                        artist
                    }
                    val landing: ArtistPage? = browseId?.let { id ->
                        runCatching { YtMusicRepository.artistLanding(id).getOrNull() }.getOrNull()
                    }
                    Triple(updatedArtist, browseId, landing)
                }
            }
        }.awaitAll()

        val newlyResolved = resolvedPairs.map { it.first }
            .filter { !it.browseId.isNullOrBlank() }
            .associateBy { it.name.trim().lowercase() }
        PersonalProfileStore.updateResolvedArtists(newlyResolved)

        val namesSummary = focusArtists.take(3).joinToString(", ") { it.name }

        // 1. Recommended songs featuring their compositions (from artistLanding.songs + catalog search)
        val songListsDeferred = resolvedPairs.map { (artist, _, landing) ->
            async {
                val fromLanding = landing?.songs.orEmpty().map { it.toShelfItem() }
                if (fromLanding.size >= 4) {
                    fromLanding
                } else {
                    val searched = sem.withPermit {
                        runCatching {
                            YtMusicRepository.search("${artist.name} songs", SearchFilter.SONGS)
                                .getOrNull()
                                .orEmpty()
                                .mapNotNull { res ->
                                    when (res) {
                                        is SearchResult.TopTrack -> res.song.toShelfItem()
                                        is SearchResult.Track -> res.song.toShelfItem()
                                        is SearchResult.Browse -> null
                                    }
                                }
                        }.getOrDefault(emptyList())
                    }
                    (fromLanding + searched).distinctBy { it.videoId ?: it.title }
                }
            }
        }

        // 2. Albums and collections from selected artists
        val albumListsDeferred = resolvedPairs.map { (artist, _, landing) ->
            async {
                val fromLanding = landing?.sections.orEmpty()
                    .filter {
                        it.title.contains("album", ignoreCase = true) ||
                            it.title.contains("single", ignoreCase = true)
                    }
                    .flatMap { it.items }
                if (fromLanding.size >= 4) {
                    fromLanding
                } else {
                    val searched = sem.withPermit {
                        runCatching {
                            YtMusicRepository.search("${artist.name} album", SearchFilter.ALBUMS)
                                .getOrNull()
                                .orEmpty()
                                .filterIsInstance<SearchResult.Browse>()
                                .map { res ->
                                    ShelfItem(
                                        title = res.item.title,
                                        subtitle = res.item.subtitle,
                                        thumbnailUrl = res.item.thumbnailUrl,
                                        videoId = null,
                                        browseId = res.item.browseId,
                                        isVideo = false,
                                    )
                                }
                        }.getOrDefault(emptyList())
                    }
                    (fromLanding + searched).distinctBy { it.browseId ?: it.title }
                }
            }
        }

        // 3. Artist-based playlists
        val playlistListsDeferred = resolvedPairs.map { (artist, _, _) ->
            async {
                sem.withPermit {
                    runCatching {
                        YtMusicRepository.search("${artist.name} hits playlist", SearchFilter.PLAYLISTS)
                            .getOrNull()
                            .orEmpty()
                            .filterIsInstance<SearchResult.Browse>()
                            .map { res ->
                                ShelfItem(
                                    title = res.item.title,
                                    subtitle = res.item.subtitle,
                                    thumbnailUrl = res.item.thumbnailUrl,
                                    videoId = null,
                                    browseId = res.item.browseId,
                                    isVideo = false,
                                )
                            }
                    }.getOrDefault(emptyList())
                }
            }
        }

        // 4. Discovery Station seeded from selected artists
        val discoveryDeferred = async {
            val seedQuery = focusArtists.take(2).joinToString(" ") { it.name } + " radio mix"
            sem.withPermit {
                runCatching {
                    YtMusicRepository.search(seedQuery, SearchFilter.SONGS)
                        .getOrNull()
                        .orEmpty()
                        .mapNotNull { res ->
                            when (res) {
                                is SearchResult.TopTrack -> res.song.toShelfItem()
                                is SearchResult.Track -> res.song.toShelfItem()
                                is SearchResult.Browse -> null
                            }
                        }
                }.getOrDefault(emptyList())
            }
        }

        val recommendedSongs = interleave(songListsDeferred.awaitAll())
            .distinctBy(::dedupeKey)
            .take(16)
        val recommendedKeys = recommendedSongs.map(::dedupeKey).toSet()
        val artistAlbums = interleave(albumListsDeferred.awaitAll())
            .distinctBy(::dedupeKey)
            .take(14)
        val artistPlaylists = interleave(playlistListsDeferred.awaitAll())
            .distinctBy(::dedupeKey)
            .take(12)
        val discoverySongs = discoveryDeferred.await()
            .distinctBy(::dedupeKey)
            .filterNot { dedupeKey(it) in recommendedKeys }
            .take(14)

        buildList {
            if (recommendedSongs.isNotEmpty()) {
                add(
                    HomeShelf(
                        title = "Recommended for You",
                        items = recommendedSongs,
                        subtitle = "Featuring $namesSummary · From your artists",
                        layout = ShelfLayout.LIST,
                    ),
                )
            }
            if (artistAlbums.isNotEmpty()) {
                add(
                    HomeShelf(
                        title = "Albums & Collections",
                        items = artistAlbums,
                        subtitle = "By your favourite artists · From your artists",
                        layout = ShelfLayout.CARDS,
                    ),
                )
            }
            if (artistPlaylists.isNotEmpty()) {
                add(
                    HomeShelf(
                        title = "Artist Mixes & Playlists",
                        items = artistPlaylists,
                        subtitle = "Curated around $namesSummary · From your artists",
                        layout = ShelfLayout.CARDS,
                    ),
                )
            }
            if (discoverySongs.isNotEmpty()) {
                add(
                    HomeShelf(
                        title = "Discovery Station",
                        items = discoverySongs,
                        subtitle = "Inspired by your artists · From your artists",
                        layout = ShelfLayout.CARDS,
                    ),
                )
            }
        }
    }

    private fun Song.toShelfItem(): ShelfItem = ShelfItem(
        title = title,
        subtitle = artist,
        thumbnailUrl = thumbnailUrl,
        videoId = videoId,
        browseId = albumId,
        isVideo = isVideo,
    )

    private fun dedupeKey(item: ShelfItem): String =
        item.videoId?.takeIf { it.isNotBlank() }
            ?: item.browseId?.takeIf { it.isNotBlank() }
            ?: "${item.title.trim().lowercase()}|${item.subtitle.trim().lowercase()}"

    private fun <T> interleave(groups: List<List<T>>): List<T> {
        val maxLen = groups.maxOfOrNull { it.size } ?: 0
        return buildList {
            for (i in 0 until maxLen) {
                for (group in groups) {
                    if (i < group.size) add(group[i])
                }
            }
        }
    }
}
