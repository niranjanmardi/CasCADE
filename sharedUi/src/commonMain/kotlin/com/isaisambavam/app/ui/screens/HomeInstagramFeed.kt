package com.isaisambavam.app.ui.screens

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.MoreVert
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil3.compose.AsyncImage
import com.isaisambavam.app.data.model.CARD_ART_PX
import com.isaisambavam.app.data.model.HEADER_ART_PX
import com.isaisambavam.app.data.model.HomeShelf
import com.isaisambavam.app.data.model.ShelfItem
import com.isaisambavam.app.data.model.Song
import com.isaisambavam.app.data.model.TopPick
import com.isaisambavam.app.data.model.TopPickMood
import com.isaisambavam.app.data.model.artworkAt
import com.isaisambavam.app.sharedui.resources.Res
import com.isaisambavam.app.sharedui.resources.now_playing
import com.isaisambavam.app.sharedui.resources.play
import com.isaisambavam.app.sharedui.resources.show_all
import com.isaisambavam.app.ui.components.PAGE_GUTTER
import com.isaisambavam.app.ui.components.SearchPlayingBars
import com.isaisambavam.app.ui.components.ShimmerBox
import com.isaisambavam.app.ui.components.contextClick
import com.isaisambavam.app.ui.components.longPressMenuClickable
import com.isaisambavam.app.ui.components.thumbnailBorder
import kotlinx.coroutines.launch
import org.jetbrains.compose.resources.stringResource

private val CascadeRed = Color(0xFFE52325)
private val CascadeOrange = Color(0xFFFF8A00)

internal data class BentoItemRef(
    val item: ShelfItem,
    val shelfTitle: String,
    val shelfSubtitle: String,
)

internal sealed interface HomeFeedEntry {
    val stableKey: String

    /** Large editorial rectangular poster — anchored as the lead Recommended For You poster. */
    data class LargePoster(
        override val stableKey: String,
        val ref: BentoItemRef,
        val portrait: Boolean = false,
    ) : HomeFeedEntry

    /** Asymmetric 3-item bento collection: 1 tall vertical card + 2 stacked square/compact cards. */
    data class AsymmetricTrio(
        override val stableKey: String,
        val lead: BentoItemRef,
        val topRight: BentoItemRef,
        val bottomRight: BentoItemRef,
    ) : HomeFeedEntry

    /** Two balanced small square album/song cards side by side. */
    data class DualSquareAlbums(
        override val stableKey: String,
        val left: BentoItemRef,
        val right: BentoItemRef,
    ) : HomeFeedEntry

    /** Wide landscape playlist/collection banner. */
    data class WidePlaylistBanner(
        override val stableKey: String,
        val ref: BentoItemRef,
    ) : HomeFeedEntry

    /** Two compact rectangular music cards stacked cleanly in one bento container. */
    data class CompactMusicCards(
        override val stableKey: String,
        val items: List<BentoItemRef>,
    ) : HomeFeedEntry

    /** Circular artist cards row (no horizontal nesting). */
    data class CircularArtistsRow(
        override val stableKey: String,
        val sectionTitle: String,
        val artists: List<BentoItemRef>,
    ) : HomeFeedEntry

    data class TopPickCardEntry(
        override val stableKey: String,
        val pick: TopPick,
    ) : HomeFeedEntry

    data class MoodCollectionEntry(
        override val stableKey: String,
        val mood: TopPickMood,
    ) : HomeFeedEntry
}

private fun ShelfItem.identityKey(): String =
    videoId?.takeIf { it.isNotBlank() }
        ?: browseId?.takeIf { it.isNotBlank() }
        ?: "${title.trim().lowercase()}|${subtitle.trim().lowercase()}"

internal fun buildInstagramHomeEntries(
    shelves: List<HomeShelf>,
    topPicks: List<TopPick>?,
    includeMoods: Boolean,
    featuredArtists: List<ShelfItem> = emptyList(),
): List<HomeFeedEntry> {
    if (shelves.isEmpty() && topPicks.isNullOrEmpty() && featuredArtists.isEmpty()) return emptyList()

    val seenItems = HashSet<String>()
    val artistPool = ArrayList<BentoItemRef>()
    val playlistOrAlbumPool = ArrayList<BentoItemRef>()
    val flattened = ArrayList<BentoItemRef>()

    // Separate real artist items (with valid browseId) for Circular Artist Bento cards
    featuredArtists.forEach { artist ->
        val idKey = artist.identityKey()
        if (artist.browseId != null && seenItems.add("artist:$idKey")) {
            artistPool.add(BentoItemRef(artist, "Your Artists", "Selected artists"))
        }
    }
    shelves.forEach { shelf ->
        val isArtistShelf = shelf.title.contains("artist", ignoreCase = true)
        shelf.items.forEach { item ->
            val looksLikeArtist = item.videoId == null &&
                item.browseId?.startsWith("UC") == true &&
                (isArtistShelf || item.subtitle.contains("artist", ignoreCase = true))
            if (looksLikeArtist && artistPool.size < 8) {
                val idKey = item.identityKey()
                if (seenItems.add("artist:$idKey")) {
                    artistPool.add(BentoItemRef(item, shelf.title, shelf.subtitle))
                }
            }
        }
    }

    // Interleave remaining recommendations round-robin across shelves with strict deduplication
    val cursors = IntArray(shelves.size)
    var remaining = true
    var wave = 0
    while (remaining) {
        remaining = false
        for (sIdx in shelves.indices) {
            val shelf = shelves[sIdx]
            val start = cursors[sIdx]
            if (start >= shelf.items.size) continue
            remaining = true
            val takeCount = if (sIdx < 4) 2 else 1
            var taken = 0
            var cur = start
            while (cur < shelf.items.size && taken < takeCount) {
                val item = shelf.items[cur++]
                val idKey = item.identityKey()
                if (seenItems.add(idKey)) {
                    val ref = BentoItemRef(item, shelf.title, shelf.subtitle)
                    flattened.add(ref)
                    if (item.videoId == null && item.browseId != null) {
                        playlistOrAlbumPool.add(ref)
                    }
                    taken++
                }
            }
            cursors[sIdx] = cur
        }
        wave++
        if (wave > 120) break
    }

    val entries = ArrayList<HomeFeedEntry>()
    val usedKeys = HashSet<String>()
    fun uniqueKey(base: String): String {
        if (usedKeys.add(base)) return base
        var n = 2
        while (!usedKeys.add("$base#$n")) n++
        return "$base#$n"
    }

    val availablePicks = topPicks.orEmpty().toMutableList()
    val moods = if (includeMoods) TopPickMood.entries.filter { it.isCoreMood } else emptyList()
    var moodCursor = 0
    var artistCursor = 0

    var i = 0
    // 1. Anchor Lead Large Recommended For You Poster
    if (i < flattened.size) {
        val lead = flattened[i++]
        entries.add(
            HomeFeedEntry.LargePoster(
                stableKey = uniqueKey("hero:${lead.item.identityKey()}"),
                ref = lead,
                portrait = false,
            ),
        )
    } else if (availablePicks.isNotEmpty()) {
        val pick = availablePicks.removeAt(0)
        entries.add(HomeFeedEntry.TopPickCardEntry(uniqueKey("tp:${pick.kind.name}:${pick.title}"), pick))
    }

    // 2. Circular Artist Spotlight row if artists exist
    if (artistPool.isNotEmpty()) {
        val chunk = artistPool.drop(artistCursor).take(4)
        artistCursor += chunk.size
        entries.add(
            HomeFeedEntry.CircularArtistsRow(
                stableKey = uniqueKey("artists:lead"),
                sectionTitle = "Artists For You",
                artists = chunk,
            ),
        )
    }

    // Dynamic rotating bento pattern — never repeats consecutive identical shapes!
    var step = 0
    while (i < flattened.size) {
        val leftCount = flattened.size - i
        when (step % 6) {
            // Pattern 0: Asymmetric Bento Trio (1 tall left + 2 stacked right)
            0 -> {
                if (leftCount >= 3) {
                    val a = flattened[i]
                    val b = flattened[i + 1]
                    val c = flattened[i + 2]
                    i += 3
                    entries.add(
                        HomeFeedEntry.AsymmetricTrio(
                            stableKey = uniqueKey("trio:${a.item.identityKey()}:${b.item.identityKey()}"),
                            lead = a,
                            topRight = b,
                            bottomRight = c,
                        ),
                    )
                } else {
                    val single = flattened[i++]
                    entries.add(HomeFeedEntry.WidePlaylistBanner(uniqueKey("wide:${single.item.identityKey()}"), single))
                }
            }
            // Pattern 1: Wide Playlist / Collection Banner + optional TopPick
            1 -> {
                val wideItem = flattened[i++]
                entries.add(
                    HomeFeedEntry.WidePlaylistBanner(
                        stableKey = uniqueKey("wide:${wideItem.item.identityKey()}"),
                        ref = wideItem,
                    ),
                )
                if (availablePicks.isNotEmpty()) {
                    val pick = availablePicks.removeAt(0)
                    entries.add(
                        HomeFeedEntry.TopPickCardEntry(
                            stableKey = uniqueKey("tp:${pick.kind.name}:${pick.browseId ?: pick.title}"),
                            pick = pick,
                        ),
                    )
                }
            }
            // Pattern 2: Dual Small Square Album / Song Cards
            2 -> {
                if (leftCount >= 2) {
                    val l = flattened[i]
                    val r = flattened[i + 1]
                    i += 2
                    entries.add(
                        HomeFeedEntry.DualSquareAlbums(
                            stableKey = uniqueKey("dual:${l.item.identityKey()}:${r.item.identityKey()}"),
                            left = l,
                            right = r,
                        ),
                    )
                } else {
                    val single = flattened[i++]
                    entries.add(HomeFeedEntry.LargePoster(uniqueKey("hero:${single.item.identityKey()}"), single, portrait = true))
                }
            }
            // Pattern 3: Compact Rectangular Music Cards (2-row stack)
            3 -> {
                val chunk = flattened.subList(i, (i + 2).coerceAtMost(flattened.size)).toList()
                i += chunk.size
                entries.add(
                    HomeFeedEntry.CompactMusicCards(
                        stableKey = uniqueKey("compact:${chunk.first().item.identityKey()}"),
                        items = chunk,
                    ),
                )
            }
            // Pattern 4: Large Portrait Poster + optional Circular Artists / Mood Banner
            4 -> {
                val big = flattened[i++]
                entries.add(
                    HomeFeedEntry.LargePoster(
                        stableKey = uniqueKey("portrait:${big.item.identityKey()}"),
                        ref = big,
                        portrait = true,
                    ),
                )
                if (artistCursor < artistPool.size) {
                    val chunk = artistPool.drop(artistCursor).take(4)
                    artistCursor += chunk.size
                    entries.add(
                        HomeFeedEntry.CircularArtistsRow(
                            stableKey = uniqueKey("artists:$artistCursor"),
                            sectionTitle = "More Artists",
                            artists = chunk,
                        ),
                    )
                } else if (moodCursor < moods.size) {
                    val mood = moods[moodCursor++]
                    entries.add(HomeFeedEntry.MoodCollectionEntry(uniqueKey("mood:${mood.name}"), mood))
                }
            }
            // Pattern 5: Asymmetric Trio flipped visually / Wide Banner + Compact pair
            else -> {
                if (leftCount >= 3) {
                    val a = flattened[i]
                    val b = flattened[i + 1]
                    val c = flattened[i + 2]
                    i += 3
                    entries.add(
                        HomeFeedEntry.AsymmetricTrio(
                            stableKey = uniqueKey("trio2:${a.item.identityKey()}:${c.item.identityKey()}"),
                            lead = a,
                            topRight = b,
                            bottomRight = c,
                        ),
                    )
                } else {
                    val item = flattened[i++]
                    entries.add(HomeFeedEntry.LargePoster(uniqueKey("hero:${item.item.identityKey()}"), item))
                }
                if (moodCursor < moods.size) {
                    val mood = moods[moodCursor++]
                    entries.add(HomeFeedEntry.MoodCollectionEntry(uniqueKey("mood:${mood.name}"), mood))
                }
            }
        }
        step++
    }

    while (availablePicks.isNotEmpty()) {
        val pick = availablePicks.removeAt(0)
        entries.add(
            HomeFeedEntry.TopPickCardEntry(
                stableKey = uniqueKey("tp:${pick.kind.name}:${pick.browseId ?: pick.title}"),
                pick = pick,
            ),
        )
    }

    return entries
}

internal fun isPosterPlaying(item: ShelfItem, currentSong: Song?, isPlaying: Boolean): Boolean {
    if (!isPlaying || currentSong == null) return false
    return isPosterCurrent(item, currentSong)
}

internal fun isPosterCurrent(item: ShelfItem, currentSong: Song?): Boolean {
    if (currentSong == null) return false
    if (item.videoId != null && item.videoId == currentSong.videoId) return true
    return item.videoId != null && item.title == currentSong.title && item.subtitle == currentSong.artist
}

@Composable
internal fun VerticalPosterFeedItem(
    entry: HomeFeedEntry,
    currentSong: Song?,
    isPlaying: Boolean,
    listenerName: String?,
    onItemClick: (ShelfItem, String) -> Unit,
    onItemLongPress: ((ShelfItem) -> Unit)?,
    onTopPickClick: ((TopPick, String) -> Unit)?,
    onTopPickLongPress: ((TopPick) -> Unit)?,
    onMoodClick: ((TopPickMood, String) -> Unit)?,
    onMoodsShowAll: () -> Unit,
) {
    PosterEntranceContainer(itemKey = entry.stableKey) {
        when (entry) {
            is HomeFeedEntry.TopPickCardEntry -> {
                if (onTopPickClick != null) {
                    VerticalTopPickPoster(
                        pick = entry.pick,
                        listenerName = listenerName,
                        onClick = onTopPickClick,
                        onLongPress = onTopPickLongPress?.takeIf { entry.pick.kind.name == "LATEST_RELEASE" },
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = PAGE_GUTTER, vertical = 8.dp),
                    )
                }
            }
            is HomeFeedEntry.MoodCollectionEntry -> {
                if (onMoodClick != null) {
                    VerticalMoodCollectionPoster(
                        mood = entry.mood,
                        onPlayMood = { title -> onMoodClick(entry.mood, title) },
                        onShowAll = onMoodsShowAll,
                    )
                }
            }
            is HomeFeedEntry.LargePoster -> {
                val active = isPosterCurrent(entry.ref.item, currentSong)
                val playing = active && isPlaying
                LargeEditorialPoster(
                    ref = entry.ref,
                    portrait = entry.portrait,
                    isCurrent = active,
                    isPlaying = playing,
                    onPlay = { onItemClick(entry.ref.item, entry.ref.shelfTitle) },
                    onMore = onItemLongPress?.let { { it(entry.ref.item) } },
                )
            }
            is HomeFeedEntry.AsymmetricTrio -> BentoAsymmetricTrioRow(
                entry = entry,
                currentSong = currentSong,
                isPlaying = isPlaying,
                onItemClick = onItemClick,
                onItemLongPress = onItemLongPress,
            )
            is HomeFeedEntry.DualSquareAlbums -> BentoDualSquaresRow(
                entry = entry,
                currentSong = currentSong,
                isPlaying = isPlaying,
                onItemClick = onItemClick,
                onItemLongPress = onItemLongPress,
            )
            is HomeFeedEntry.WidePlaylistBanner -> {
                val active = isPosterCurrent(entry.ref.item, currentSong)
                BentoWidePlaylistBanner(
                    ref = entry.ref,
                    isCurrent = active,
                    isPlaying = active && isPlaying,
                    onPlay = { onItemClick(entry.ref.item, entry.ref.shelfTitle) },
                    onMore = onItemLongPress?.let { { it(entry.ref.item) } },
                )
            }
            is HomeFeedEntry.CompactMusicCards -> BentoCompactMusicStack(
                refs = entry.items,
                currentSong = currentSong,
                isPlaying = isPlaying,
                onItemClick = onItemClick,
                onItemLongPress = onItemLongPress,
            )
            is HomeFeedEntry.CircularArtistsRow -> BentoCircularArtistsStrip(
                sectionTitle = entry.sectionTitle,
                artists = entry.artists,
                onArtistClick = { ref -> onItemClick(ref.item, ref.shelfTitle) },
            )
        }
    }
}

@Composable
private fun PosterEntranceContainer(
    itemKey: String,
    content: @Composable () -> Unit,
) {
    val motion = LocalArtworkMotion.current
    val progress = remember(itemKey) { Animatable(if (motion) 0.94f else 1f) }
    LaunchedEffect(itemKey, motion) {
        if (motion && progress.value < 1f) {
            launch {
                progress.animateTo(1f, animationSpec = tween(220, easing = FastOutSlowInEasing))
            }
        } else {
            progress.snapTo(1f)
        }
    }
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .graphicsLayer {
                val p = progress.value
                val norm = ((p - 0.94f) / 0.06f).coerceIn(0f, 1f)
                alpha = 0.48f + 0.52f * norm
                val s = 0.975f + 0.025f * norm
                scaleX = s
                scaleY = s
            },
    ) {
        content()
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun LargeEditorialPoster(
    ref: BentoItemRef,
    portrait: Boolean,
    isCurrent: Boolean,
    isPlaying: Boolean,
    onPlay: () -> Unit,
    onMore: (() -> Unit)?,
) {
    val item = ref.item
    val categoryTitle = localizeShelfTitle(ref.shelfTitle)
    val subtitleText = localizeCardSubtitle(item.subtitle)
    val shape = RoundedCornerShape(24.dp)
    val aspect = when {
        item.isVideo -> 1.35f
        portrait -> 0.86f
        else -> 1.0f
    }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = PAGE_GUTTER, vertical = 8.dp),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 4.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(
                text = categoryTitle.uppercase(),
                style = MaterialTheme.typography.labelSmall.copy(
                    letterSpacing = 1.2.sp,
                    fontWeight = FontWeight.Bold,
                ),
                color = MaterialTheme.colorScheme.primary,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f),
            )
            if (onMore != null) {
                IconButton(onClick = onMore, modifier = Modifier.size(28.dp)) {
                    Icon(
                        imageVector = Icons.Rounded.MoreVert,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(18.dp),
                    )
                }
            }
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(aspect)
                .clip(shape)
                .thumbnailBorder(shape)
                .background(MaterialTheme.colorScheme.surfaceVariant)
                .longPressMenuClickable(onClick = onPlay, onLongClick = onMore)
                .contextClick(onMore),
        ) {
            AsyncImage(
                model = item.thumbnailUrl.artworkAt(HEADER_ART_PX),
                contentDescription = item.title,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize(),
            )
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            0.38f to Color.Transparent,
                            0.72f to Color.Black.copy(alpha = 0.46f),
                            1f to Color.Black.copy(alpha = 0.88f),
                        ),
                    ),
            )
            if (isCurrent) {
                Surface(
                    shape = CircleShape,
                    color = CascadeRed.copy(alpha = 0.90f),
                    modifier = Modifier
                        .align(Alignment.TopStart)
                        .padding(14.dp),
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        if (isPlaying) SearchPlayingBars(Modifier.size(14.dp))
                        Text(
                            text = stringResource(Res.string.now_playing),
                            color = Color.White,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                        )
                    }
                }
            }
            Column(
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .fillMaxWidth()
                    .padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Text(
                    text = item.title,
                    style = MaterialTheme.typography.headlineSmall.copy(
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 21.sp,
                        lineHeight = 25.sp,
                    ),
                    color = Color.White,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
                if (subtitleText.isNotBlank()) {
                    Text(
                        text = subtitleText,
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color.White.copy(alpha = 0.84f),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
                Spacer(Modifier.height(4.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Button(
                        onClick = onPlay,
                        shape = CircleShape,
                        colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent, contentColor = Color.White),
                        contentPadding = PaddingValues(),
                        modifier = Modifier
                            .height(38.dp)
                            .clip(CircleShape)
                            .background(Brush.horizontalGradient(listOf(CascadeRed, CascadeOrange))),
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 16.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Icon(Icons.Rounded.PlayArrow, null, tint = Color.White, modifier = Modifier.size(18.dp))
                            Text(
                                text = if (item.videoId != null) stringResource(Res.string.play) else "Listen",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                            )
                        }
                    }
                    if (onMore != null) {
                        Surface(
                            shape = CircleShape,
                            color = Color.White.copy(alpha = 0.16f),
                            modifier = Modifier
                                .size(38.dp)
                                .clip(CircleShape)
                                .clickable(onClick = onMore),
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(Icons.Rounded.MoreVert, null, tint = Color.White, modifier = Modifier.size(18.dp))
                            }
                        }
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun BentoAsymmetricTrioRow(
    entry: HomeFeedEntry.AsymmetricTrio,
    currentSong: Song?,
    isPlaying: Boolean,
    onItemClick: (ShelfItem, String) -> Unit,
    onItemLongPress: ((ShelfItem) -> Unit)?,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = PAGE_GUTTER, vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.Top,
    ) {
        // Left: Tall vertical bento card (252.dp)
        val leadActive = isPosterCurrent(entry.lead.item, currentSong)
        val leadShape = RoundedCornerShape(22.dp)
        Box(
            modifier = Modifier
                .weight(1.12f)
                .height(252.dp)
                .clip(leadShape)
                .thumbnailBorder(leadShape)
                .background(MaterialTheme.colorScheme.surfaceVariant)
                .longPressMenuClickable(
                    onClick = { onItemClick(entry.lead.item, entry.lead.shelfTitle) },
                    onLongClick = onItemLongPress?.let { { it(entry.lead.item) } },
                )
                .contextClick(onItemLongPress?.let { { it(entry.lead.item) } }),
        ) {
            AsyncImage(
                model = entry.lead.item.thumbnailUrl.artworkAt(HEADER_ART_PX),
                contentDescription = entry.lead.item.title,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize(),
            )
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            0.35f to Color.Transparent,
                            1f to Color.Black.copy(alpha = 0.88f),
                        ),
                    ),
            )
            if (leadActive && isPlaying) {
                SearchPlayingBars(
                    Modifier
                        .align(Alignment.TopEnd)
                        .padding(12.dp)
                        .size(16.dp),
                )
            }
            Column(
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .fillMaxWidth()
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(3.dp),
            ) {
                Text(
                    text = localizeShelfTitle(entry.lead.shelfTitle).uppercase(),
                    color = CascadeOrange,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 0.9.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Text(
                    text = entry.lead.item.title,
                    color = Color.White,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 16.sp,
                    lineHeight = 19.sp,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
                Text(
                    text = localizeCardSubtitle(entry.lead.item.subtitle),
                    color = Color.White.copy(alpha = 0.80f),
                    fontSize = 12.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }

        // Right: Two stacked compact bento cards (120.dp each + 12.dp gap = 252.dp exact height!)
        Column(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            listOf(entry.topRight, entry.bottomRight).forEach { subRef ->
                val active = isPosterCurrent(subRef.item, currentSong)
                val cardShape = RoundedCornerShape(18.dp)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(120.dp)
                        .clip(cardShape)
                        .thumbnailBorder(cardShape)
                        .background(MaterialTheme.colorScheme.surfaceVariant)
                        .longPressMenuClickable(
                            onClick = { onItemClick(subRef.item, subRef.shelfTitle) },
                            onLongClick = onItemLongPress?.let { { it(subRef.item) } },
                        )
                        .contextClick(onItemLongPress?.let { { it(subRef.item) } }),
                ) {
                    AsyncImage(
                        model = subRef.item.thumbnailUrl.artworkAt(CARD_ART_PX),
                        contentDescription = subRef.item.title,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize(),
                    )
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(
                                Brush.verticalGradient(
                                    0.25f to Color.Transparent,
                                    1f to Color.Black.copy(alpha = 0.86f),
                                ),
                            ),
                    )
                    if (active && isPlaying) {
                        SearchPlayingBars(Modifier.align(Alignment.TopEnd).padding(8.dp).size(14.dp))
                    }
                    Column(
                        modifier = Modifier
                            .align(Alignment.BottomStart)
                            .fillMaxWidth()
                            .padding(10.dp),
                    ) {
                        Text(
                            text = subRef.item.title,
                            color = Color.White,
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.5.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Text(
                            text = localizeCardSubtitle(subRef.item.subtitle),
                            color = Color.White.copy(alpha = 0.78f),
                            fontSize = 11.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun BentoDualSquaresRow(
    entry: HomeFeedEntry.DualSquareAlbums,
    currentSong: Song?,
    isPlaying: Boolean,
    onItemClick: (ShelfItem, String) -> Unit,
    onItemLongPress: ((ShelfItem) -> Unit)?,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = PAGE_GUTTER, vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        listOf(entry.left, entry.right).forEach { ref ->
            val active = isPosterCurrent(ref.item, currentSong)
            val shape = RoundedCornerShape(20.dp)
            Column(
                modifier = Modifier
                    .weight(1f)
                    .longPressMenuClickable(
                        onClick = { onItemClick(ref.item, ref.shelfTitle) },
                        onLongClick = onItemLongPress?.let { { it(ref.item) } },
                    )
                    .contextClick(onItemLongPress?.let { { it(ref.item) } }),
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .aspectRatio(1f)
                        .clip(shape)
                        .thumbnailBorder(shape)
                        .background(MaterialTheme.colorScheme.surfaceVariant),
                ) {
                    AsyncImage(
                        model = ref.item.thumbnailUrl.artworkAt(CARD_ART_PX),
                        contentDescription = ref.item.title,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize(),
                    )
                    if (active && isPlaying) {
                        SearchPlayingBars(Modifier.align(Alignment.Center))
                    } else {
                        Box(
                            modifier = Modifier
                                .align(Alignment.BottomEnd)
                                .padding(8.dp)
                                .size(30.dp)
                                .clip(CircleShape)
                                .background(Color.Black.copy(alpha = 0.56f)),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(Icons.Rounded.PlayArrow, null, tint = Color.White, modifier = Modifier.size(18.dp))
                        }
                    }
                }
                Spacer(Modifier.height(7.dp))
                Text(
                    text = ref.item.title,
                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                    color = MaterialTheme.colorScheme.onBackground,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Text(
                    text = localizeCardSubtitle(ref.item.subtitle),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun BentoWidePlaylistBanner(
    ref: BentoItemRef,
    isCurrent: Boolean,
    isPlaying: Boolean,
    onPlay: () -> Unit,
    onMore: (() -> Unit)?,
) {
    val item = ref.item
    val shape = RoundedCornerShape(22.dp)
    val subtitleText = localizeCardSubtitle(item.subtitle)

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = PAGE_GUTTER, vertical = 8.dp)
            .aspectRatio(1.92f)
            .clip(shape)
            .thumbnailBorder(shape)
            .background(MaterialTheme.colorScheme.surfaceVariant)
            .longPressMenuClickable(onClick = onPlay, onLongClick = onMore)
            .contextClick(onMore),
    ) {
        AsyncImage(
            model = item.thumbnailUrl.artworkAt(HEADER_ART_PX),
            contentDescription = item.title,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize(),
        )
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.horizontalGradient(
                        0.0f to Color.Black.copy(alpha = 0.86f),
                        0.65f to Color.Black.copy(alpha = 0.45f),
                        1.0f to Color.Black.copy(alpha = 0.25f),
                    ),
                ),
        )
        Row(
            modifier = Modifier
                .fillMaxSize()
                .padding(18.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(5.dp),
            ) {
                Surface(
                    shape = CircleShape,
                    color = CascadeOrange.copy(alpha = 0.24f),
                    border = BorderStroke(0.8.dp, CascadeOrange.copy(alpha = 0.65f)),
                ) {
                    Text(
                        text = localizeShelfTitle(ref.shelfTitle).uppercase(),
                        color = Color.White,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 0.9.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp),
                    )
                }
                Text(
                    text = item.title,
                    color = Color.White,
                    fontWeight = FontWeight.Black,
                    fontSize = 19.sp,
                    lineHeight = 23.sp,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
                if (subtitleText.isNotBlank()) {
                    Text(
                        text = subtitleText,
                        color = Color.White.copy(alpha = 0.82f),
                        fontSize = 13.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
            Spacer(Modifier.width(12.dp))
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .clip(CircleShape)
                    .background(Brush.linearGradient(listOf(CascadeRed, CascadeOrange)))
                    .clickable(onClick = onPlay),
                contentAlignment = Alignment.Center,
            ) {
                if (isCurrent && isPlaying) {
                    SearchPlayingBars(Modifier.size(18.dp))
                } else {
                    Icon(Icons.Rounded.PlayArrow, null, tint = Color.White, modifier = Modifier.size(24.dp))
                }
            }
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun BentoCompactMusicStack(
    refs: List<BentoItemRef>,
    currentSong: Song?,
    isPlaying: Boolean,
    onItemClick: (ShelfItem, String) -> Unit,
    onItemLongPress: ((ShelfItem) -> Unit)?,
) {
    val shape = RoundedCornerShape(22.dp)
    Surface(
        shape = shape,
        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.46f),
        border = BorderStroke(0.7.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.25f)),
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = PAGE_GUTTER, vertical = 8.dp),
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            refs.forEachIndexed { idx, ref ->
                if (idx > 0) {
                    HorizontalDivider(
                        modifier = Modifier.padding(horizontal = 14.dp),
                        thickness = 0.5.dp,
                        color = MaterialTheme.colorScheme.outline.copy(alpha = 0.3f),
                    )
                }
                val item = ref.item
                val active = isPosterCurrent(item, currentSong)
                val playing = active && isPlaying
                val onMore = onItemLongPress?.let { { it(item) } }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .longPressMenuClickable(
                            onClick = { onItemClick(item, ref.shelfTitle) },
                            onLongClick = onMore,
                        )
                        .contextClick(onMore)
                        .padding(horizontal = 14.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(62.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .thumbnailBorder(RoundedCornerShape(14.dp))
                            .background(MaterialTheme.colorScheme.surfaceVariant),
                    ) {
                        AsyncImage(
                            model = item.thumbnailUrl.artworkAt(CARD_ART_PX),
                            contentDescription = item.title,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize(),
                        )
                        if (playing) SearchPlayingBars(Modifier.align(Alignment.Center))
                    }
                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(2.dp),
                    ) {
                        Text(
                            text = item.title,
                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.onBackground,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Text(
                            text = localizeCardSubtitle(item.subtitle),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                    Box(
                        modifier = Modifier
                            .size(34.dp)
                            .clip(CircleShape)
                            .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.14f))
                            .clickable { onItemClick(item, ref.shelfTitle) },
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.PlayArrow,
                            contentDescription = stringResource(Res.string.play),
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(19.dp),
                        )
                    }
                    if (onMore != null) {
                        IconButton(onClick = onMore, modifier = Modifier.size(28.dp)) {
                            Icon(
                                imageVector = Icons.Rounded.MoreVert,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.size(18.dp),
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun BentoCircularArtistsStrip(
    sectionTitle: String,
    artists: List<BentoItemRef>,
    onArtistClick: (BentoItemRef) -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = PAGE_GUTTER, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Text(
            text = sectionTitle.uppercase(),
            style = MaterialTheme.typography.labelSmall.copy(
                letterSpacing = 1.2.sp,
                fontWeight = FontWeight.Bold,
            ),
            color = MaterialTheme.colorScheme.primary,
            modifier = Modifier.padding(horizontal = 4.dp),
        )
        val displayed = artists.take(4)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            displayed.forEach { ref ->
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(16.dp))
                        .clickable { onArtistClick(ref) }
                        .padding(vertical = 4.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .aspectRatio(1f)
                            .clip(CircleShape)
                            .background(Brush.linearGradient(listOf(CascadeRed.copy(alpha = 0.25f), CascadeOrange.copy(alpha = 0.25f)))),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (!ref.item.thumbnailUrl.isNullOrBlank()) {
                            AsyncImage(
                                model = ref.item.thumbnailUrl.artworkAt(CARD_ART_PX),
                                contentDescription = ref.item.title,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.fillMaxSize(),
                            )
                        } else {
                            Text(
                                text = ref.item.title.firstOrNull()?.uppercase() ?: "A",
                                style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Black),
                                color = MaterialTheme.colorScheme.primary,
                            )
                        }
                    }
                    Text(
                        text = ref.item.title,
                        style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.SemiBold),
                        color = MaterialTheme.colorScheme.onBackground,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        textAlign = TextAlign.Center,
                    )
                }
            }
            repeat((4 - displayed.size).coerceAtLeast(0)) {
                Spacer(Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun VerticalMoodCollectionPoster(
    mood: TopPickMood,
    onPlayMood: (String) -> Unit,
    onShowAll: () -> Unit,
) {
    val moodTitle = moodBannerTitle(mood)
    val moodLine = moodBannerLine(mood)
    val shape = RoundedCornerShape(24.dp)

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = PAGE_GUTTER, vertical = 8.dp)
            .aspectRatio(1.75f)
            .clip(shape)
            .thumbnailBorder(shape)
            .clickable { onPlayMood(moodTitle) },
    ) {
        VerticalMoodBannerArt(mood, Modifier.fillMaxSize())
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        0.15f to Color.Transparent,
                        1f to Color.Black.copy(alpha = 0.62f),
                    ),
                ),
        )
        Row(
            modifier = Modifier
                .align(Alignment.TopStart)
                .fillMaxWidth()
                .padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Surface(shape = CircleShape, color = Color.Black.copy(alpha = 0.34f)) {
                Text(
                    text = "MOOD MIX",
                    color = Color.White,
                    fontSize = 11.sp,
                    letterSpacing = 1.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                )
            }
            Text(
                text = stringResource(Res.string.show_all),
                color = Color.White,
                fontSize = 12.5.sp,
                fontWeight = FontWeight.SemiBold,
                modifier = Modifier
                    .clip(CircleShape)
                    .clickable(onClick = onShowAll)
                    .padding(horizontal = 10.dp, vertical = 4.dp),
            )
        }
        Row(
            modifier = Modifier
                .align(Alignment.BottomStart)
                .fillMaxWidth()
                .padding(18.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = moodTitle,
                    color = Color.White,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 21.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Text(
                    text = moodLine,
                    color = Color.White.copy(alpha = 0.84f),
                    fontSize = 13.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            Spacer(Modifier.width(12.dp))
            Surface(shape = CircleShape, color = Color.White) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Icon(Icons.Rounded.PlayArrow, null, tint = Color.Black, modifier = Modifier.size(18.dp))
                    Text(
                        text = stringResource(Res.string.play),
                        color = Color.Black,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                    )
                }
            }
        }
    }
}

internal fun LazyListScope.verticalPosterSkeleton() {
    repeat(3) { idx ->
        item(key = "poster-skel:$idx") {
            ShimmerBox(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = PAGE_GUTTER, vertical = 10.dp)
                    .aspectRatio(if (idx == 1) 1.85f else 1.0f),
                shape = RoundedCornerShape(24.dp),
            )
        }
    }
}
