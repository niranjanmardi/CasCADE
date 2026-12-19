package com.isaisambavam.app.data.personal

import com.isaisambavam.app.data.YtMusicRepository
import com.isaisambavam.app.data.model.HomeShelf
import com.isaisambavam.app.data.model.SearchFilter
import com.isaisambavam.app.data.model.SearchResult
import com.isaisambavam.app.data.model.ShelfItem
import com.isaisambavam.app.data.model.ShelfLayout
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit

/**
 * Fetches real, authorized language-scoped catalogue sections via [YtMusicRepository.search]
 * when the listener chooses specific languages (e.g. Tamil-only) so the Home feed is
 * populated with verified catalogue content rather than unrelated global regional feeds.
 */
object LanguageHomeFeedProvider {

    private data class QuerySpec(
        val shelfTitle: String,
        val query: String,
        val filter: SearchFilter,
        val language: MusicLanguage,
        val layout: ShelfLayout = ShelfLayout.CARDS,
    )

    suspend fun fetchShelves(prefs: MusicLanguageFilterPreferences): List<HomeShelf> = coroutineScope {
        if (prefs.mode == RecommendationLanguageMode.ALL) return@coroutineScope emptyList()
        val concrete = prefs.selectedLanguages.filter { it != MusicLanguage.OTHER }
        if (concrete.isEmpty()) return@coroutineScope emptyList()

        val specs = buildSpecs(concrete)
        val semaphore = Semaphore(4)
        val perSpec = specs.map { spec ->
            async {
                semaphore.withPermit {
                    runCatching {
                        val results = YtMusicRepository.search(spec.query, spec.filter).getOrNull().orEmpty()
                        buildShelf(spec, results, prefs)
                    }.getOrNull()
                }
            }
        }.awaitAll().filterNotNull()

        // Interleave shelves fairly when multiple languages are active
        if (concrete.size <= 1) return@coroutineScope perSpec
        val byLang = concrete.map { lang -> perSpec.filter { it.subtitle.contains(lang.englishName, ignoreCase = true) } }
        val maxLen = byLang.maxOfOrNull { it.size } ?: 0
        buildList {
            for (i in 0 until maxLen) {
                for (group in byLang) {
                    if (i < group.size) add(group[i])
                }
            }
        }
    }

    private fun buildSpecs(languages: List<MusicLanguage>): List<QuerySpec> {
        val multi = languages.size > 1
        return languages.flatMap { lang ->
            when (lang) {
                MusicLanguage.TAMIL -> {
                    val base = listOf(
                        QuerySpec("Tamil Quick Picks", "tamil hit songs", SearchFilter.SONGS, lang, ShelfLayout.LIST),
                        QuerySpec("Tamil New Releases", "new tamil songs 2025 2026", SearchFilter.SONGS, lang, ShelfLayout.CARDS),
                        QuerySpec("Trending Tamil Songs", "trending tamil songs", SearchFilter.SONGS, lang, ShelfLayout.CARDS),
                        QuerySpec("Tamil Melodies", "tamil melody hit songs", SearchFilter.SONGS, lang, ShelfLayout.CARDS),
                        QuerySpec("Tamil Classics", "tamil evergreen classic songs", SearchFilter.SONGS, lang, ShelfLayout.CARDS),
                        QuerySpec("Tamil Movie Albums", "tamil movie soundtrack album", SearchFilter.ALBUMS, lang, ShelfLayout.CARDS),
                        QuerySpec("Tamil Artists", "tamil music composers singers", SearchFilter.ARTISTS, lang, ShelfLayout.CARDS),
                        QuerySpec("Tamil Personalized Mixes", "tamil hits playlist", SearchFilter.PLAYLISTS, lang, ShelfLayout.CARDS),
                    )
                    if (multi) base.take(4) else base
                }

                else -> {
                    val q = lang.englishName.lowercase()
                    val base = listOf(
                        QuerySpec("${lang.englishName} Quick Picks", "$q hit songs", SearchFilter.SONGS, lang, ShelfLayout.LIST),
                        QuerySpec("${lang.englishName} New Releases", "new $q songs", SearchFilter.SONGS, lang, ShelfLayout.CARDS),
                        QuerySpec("Trending ${lang.englishName} Songs", "trending $q music", SearchFilter.SONGS, lang, ShelfLayout.CARDS),
                        QuerySpec("${lang.englishName} Albums", "$q music album", SearchFilter.ALBUMS, lang, ShelfLayout.CARDS),
                        QuerySpec("${lang.englishName} Playlists", "$q hits playlist", SearchFilter.PLAYLISTS, lang, ShelfLayout.CARDS),
                    )
                    if (multi) base.take(3) else base
                }
            }
        }
    }

    private fun buildShelf(
        spec: QuerySpec,
        results: List<SearchResult>,
        prefs: MusicLanguageFilterPreferences,
    ): HomeShelf? {
        val unselectedNamed = (MusicLanguage.entries.toSet() - prefs.selectedLanguages - MusicLanguage.OTHER)
        val items = results.mapNotNull { res ->
            val shelfItem = when (res) {
                is SearchResult.TopTrack -> res.song.toShelfItem()
                is SearchResult.Track -> res.song.toShelfItem()
                is SearchResult.Browse -> ShelfItem(
                    title = res.item.title,
                    subtitle = res.item.subtitle,
                    thumbnailUrl = res.item.thumbnailUrl,
                    videoId = null,
                    browseId = res.item.browseId,
                    isVideo = false,
                )
            }
            val classified = MusicLanguageClassifier.classify(
                title = shelfItem.title,
                artist = shelfItem.subtitle,
                subtitle = shelfItem.subtitle,
                videoId = shelfItem.videoId,
                overrides = prefs.trackOverrides,
                artistOverrides = prefs.artistOverrides,
            )
            // Exclude any item confidently identified as an unselected language
            // (or OTHER when OTHER is unselected, e.g. Bhojpuri/Haryanvi/K-Pop).
            val isUnselected = classified.language != null && (
                classified.language in unselectedNamed ||
                    (classified.language == MusicLanguage.OTHER && MusicLanguage.OTHER !in prefs.selectedLanguages)
                )
            if (isUnselected && classified.confidence != ClassificationConfidence.LOW) {
                null
            } else {
                shelfItem
            }
        }.distinctBy { it.videoId ?: it.browseId ?: it.title }
            .take(16)

        if (items.isEmpty()) return null
        return HomeShelf(
            title = spec.shelfTitle,
            items = items,
            subtitle = "${spec.language.englishName} · From catalogue",
            layout = spec.layout,
        )
    }

    private fun com.isaisambavam.app.data.model.Song.toShelfItem(): ShelfItem = ShelfItem(
        title = title,
        subtitle = artist,
        thumbnailUrl = thumbnailUrl,
        videoId = videoId,
        browseId = albumId,
        isVideo = isVideo,
    )
}
