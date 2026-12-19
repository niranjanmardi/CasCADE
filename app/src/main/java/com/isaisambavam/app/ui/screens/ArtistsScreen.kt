package com.isaisambavam.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.Language
import androidx.compose.material.icons.rounded.MoreVert
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil3.compose.AsyncImage
import com.isaisambavam.app.data.model.BrowseItem
import com.isaisambavam.app.data.model.CARD_ART_PX
import com.isaisambavam.app.data.model.ShelfItem
import com.isaisambavam.app.data.model.Song
import com.isaisambavam.app.data.model.UiState
import com.isaisambavam.app.data.model.artworkAt
import com.isaisambavam.app.data.personal.PersonalProfileState
import com.isaisambavam.app.data.personal.RecommendationLanguageMode
import com.isaisambavam.app.data.personal.SelectedArtist
import com.isaisambavam.app.ui.MainViewModel
import com.isaisambavam.app.ui.components.MessageState
import com.isaisambavam.app.ui.components.PAGE_GUTTER
import com.isaisambavam.app.ui.components.PullToRefresh
import com.isaisambavam.app.ui.components.SearchPlayingBars
import com.isaisambavam.app.ui.components.ShimmerBox
import com.isaisambavam.app.ui.components.contextClick
import com.isaisambavam.app.ui.components.longPressMenuClickable
import com.isaisambavam.app.ui.components.thumbnailBorder

private val ArtistAccentRed = Color(0xFFE52325)
private val ArtistAccentOrange = Color(0xFFFF8A00)

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class, ExperimentalFoundationApi::class)
@Composable
fun ArtistsScreen(
    title: String,
    state: UiState<MainViewModel.ArtistsFeedData>,
    profile: PersonalProfileState,
    currentSong: Song?,
    isPlaying: Boolean,
    listState: LazyListState,
    refreshing: Boolean,
    onRefresh: () -> Unit,
    pullState: PullToRefreshState,
    onRetry: () -> Unit,
    onOpenSelectedArtist: (SelectedArtist) -> Unit,
    onOpenRecommendedArtist: (BrowseItem) -> Unit,
    onOpenCollection: (ShelfItem) -> Unit,
    onCollectionLongPress: (ShelfItem) -> Unit,
    onPlaySong: (ShelfItem) -> Unit,
    onSongLongPress: (ShelfItem) -> Unit,
    onEditFavourites: () -> Unit,
    onOpenLanguagePrefs: () -> Unit,
    contentPadding: PaddingValues,
    modifier: Modifier = Modifier,
) {
    PullToRefresh(
        refreshing = refreshing,
        onRefresh = onRefresh,
        state = pullState,
        modifier = modifier,
    ) {
        LazyColumn(
            state = listState,
            modifier = Modifier.fillMaxSize(),
            contentPadding = contentPadding,
        ) {
            item(key = "artists-header") {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = PAGE_GUTTER, vertical = 10.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = title,
                            style = MaterialTheme.typography.displaySmall.copy(fontWeight = FontWeight.Black),
                            color = MaterialTheme.colorScheme.onBackground,
                        )
                        Surface(
                            shape = CircleShape,
                            color = ArtistAccentOrange.copy(alpha = 0.14f),
                            border = BorderStroke(1.dp, ArtistAccentOrange.copy(alpha = 0.45f)),
                            modifier = Modifier
                                .clip(CircleShape)
                                .clickable(onClick = onEditFavourites),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(5.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Edit,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(14.dp),
                                )
                                Text(
                                    text = "Edit Artists",
                                    fontSize = 12.5.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.onBackground,
                                )
                            }
                        }
                    }

                    // Active music language preferences bar
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        val langLabels = if (profile.recommendationMode == RecommendationLanguageMode.ALL) {
                            listOf("All Languages")
                        } else {
                            profile.preferredLanguages.map { it.displayPair }.ifEmpty { listOf("All Languages") }
                        }
                        langLabels.forEach { label ->
                            Surface(
                                shape = CircleShape,
                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f),
                                modifier = Modifier
                                    .clip(CircleShape)
                                    .clickable(onClick = onOpenLanguagePrefs),
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.Language,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.primary,
                                        modifier = Modifier.size(13.dp),
                                    )
                                    Text(
                                        text = label,
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        color = MaterialTheme.colorScheme.onBackground,
                                    )
                                }
                            }
                        }
                    }
                }
            }

            when (state) {
                is UiState.Loading -> {
                    items(4, key = { "artists-skel:$it" }) {
                        ShimmerBox(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = PAGE_GUTTER, vertical = 8.dp)
                                .height(104.dp),
                            shape = RoundedCornerShape(20.dp),
                        )
                    }
                }

                is UiState.Error -> {
                    item(key = "artists-error") {
                        MessageState(state.message, actionLabel = "Retry", onAction = onRetry)
                    }
                }

                is UiState.Success -> {
                    val data = state.data

                    // 1. Favourite Artists (circular portrait cards in responsive rows)
                    if (data.favouriteArtists.isNotEmpty()) {
                        item(key = "fav-artists-title") {
                            ArtistsSectionHeader("Favourite Artists", "Personalized to your taste")
                        }
                        val favRows = data.favouriteArtists.chunked(3)
                        itemsIndexed(favRows, key = { idx, _ -> "fav-row:$idx" }) { _, row ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = PAGE_GUTTER, vertical = 6.dp),
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                            ) {
                                row.forEach { artist ->
                                    CircularSelectedArtistTile(
                                        name = artist.name,
                                        thumbnailUrl = artist.thumbnailUrl,
                                        onClick = { onOpenSelectedArtist(artist) },
                                        modifier = Modifier.weight(1f),
                                    )
                                }
                                repeat(3 - row.size) {
                                    Spacer(Modifier.weight(1f))
                                }
                            }
                        }
                    }

                    // 2. Recommended Artists
                    if (data.recommendedArtists.isNotEmpty()) {
                        item(key = "rec-artists-title") {
                            ArtistsSectionHeader("Recommended Artists", "Matched to your languages & picks")
                        }
                        val recRows = data.recommendedArtists.chunked(3)
                        itemsIndexed(recRows, key = { idx, _ -> "rec-row:$idx" }) { _, row ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = PAGE_GUTTER, vertical = 6.dp),
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                            ) {
                                row.forEach { artist ->
                                    CircularSelectedArtistTile(
                                        name = artist.title,
                                        thumbnailUrl = artist.thumbnailUrl,
                                        onClick = { onOpenRecommendedArtist(artist) },
                                        modifier = Modifier.weight(1f),
                                    )
                                }
                                repeat(3 - row.size) {
                                    Spacer(Modifier.weight(1f))
                                }
                            }
                        }
                    }

                    // 3. Favourite Artist Collections (2-column square album/playlist cards)
                    if (data.collections.isNotEmpty()) {
                        item(key = "artist-collections-title") {
                            ArtistsSectionHeader("Artist Collections", "Albums & mixes")
                        }
                        val colRows = data.collections.chunked(2)
                        itemsIndexed(colRows, key = { idx, row -> "col-row:$idx:${row.first().browseId ?: row.first().title}" }) { _, row ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = PAGE_GUTTER, vertical = 6.dp),
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                            ) {
                                row.forEach { col ->
                                    Column(
                                        modifier = Modifier
                                            .weight(1f)
                                            .longPressMenuClickable(
                                                onClick = { onOpenCollection(col) },
                                                onLongClick = { onCollectionLongPress(col) },
                                            )
                                            .contextClick { onCollectionLongPress(col) },
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .aspectRatio(1f)
                                                .clip(RoundedCornerShape(18.dp))
                                                .thumbnailBorder(RoundedCornerShape(18.dp))
                                                .background(MaterialTheme.colorScheme.surfaceVariant),
                                        ) {
                                            AsyncImage(
                                                model = col.thumbnailUrl.artworkAt(CARD_ART_PX),
                                                contentDescription = col.title,
                                                contentScale = ContentScale.Crop,
                                                modifier = Modifier.fillMaxSize(),
                                            )
                                        }
                                        Spacer(Modifier.height(6.dp))
                                        Text(
                                            text = col.title,
                                            style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                            color = MaterialTheme.colorScheme.onBackground,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                        Text(
                                            text = col.subtitle,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                    }
                                }
                                if (row.size == 1) Spacer(Modifier.weight(1f))
                            }
                        }
                    }

                    // 4. Artist-based Song Recommendations
                    if (data.recommendedSongs.isNotEmpty()) {
                        item(key = "artist-songs-title") {
                            ArtistsSectionHeader("Recommended Songs", "By your artists")
                        }
                        itemsIndexed(
                            items = data.recommendedSongs,
                            key = { _, item -> "artist-song:${item.videoId ?: item.title}" },
                        ) { _, songItem ->
                            val current = currentSong != null && songItem.videoId != null && songItem.videoId == currentSong.videoId
                            Surface(
                                shape = RoundedCornerShape(18.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.42f),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = PAGE_GUTTER, vertical = 4.dp)
                                    .clip(RoundedCornerShape(18.dp))
                                    .longPressMenuClickable(
                                        onClick = { onPlaySong(songItem) },
                                        onLongClick = { onSongLongPress(songItem) },
                                    )
                                    .contextClick { onSongLongPress(songItem) },
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(10.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(56.dp)
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(MaterialTheme.colorScheme.surfaceVariant),
                                    ) {
                                        AsyncImage(
                                            model = songItem.thumbnailUrl.artworkAt(CARD_ART_PX),
                                            contentDescription = songItem.title,
                                            contentScale = ContentScale.Crop,
                                            modifier = Modifier.fillMaxSize(),
                                        )
                                        if (current && isPlaying) {
                                            SearchPlayingBars(Modifier.align(Alignment.Center))
                                        }
                                    }
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = songItem.title,
                                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                            color = MaterialTheme.colorScheme.onBackground,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                        Text(
                                            text = songItem.subtitle,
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
                                            .clickable { onPlaySong(songItem) },
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        Icon(
                                            imageVector = Icons.Rounded.PlayArrow,
                                            contentDescription = "Play",
                                            tint = MaterialTheme.colorScheme.primary,
                                            modifier = Modifier.size(19.dp),
                                        )
                                    }
                                    IconButton(
                                        onClick = { onSongLongPress(songItem) },
                                        modifier = Modifier.size(28.dp),
                                    ) {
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

                    if (data.favouriteArtists.isEmpty() &&
                        data.recommendedArtists.isEmpty() &&
                        data.collections.isEmpty() &&
                        data.recommendedSongs.isEmpty()
                    ) {
                        item(key = "artists-empty") {
                            MessageState(
                                message = "No artist recommendations found right now. Pick your favourite artists or retry.",
                                actionLabel = "Retry",
                                onAction = onRetry,
                            )
                        }
                    }

                    item(key = "artists-bottom-spacer") { Spacer(Modifier.height(16.dp)) }
                }
            }
        }
    }
}

@Composable
private fun CircularSelectedArtistTile(
    name: String,
    thumbnailUrl: String?,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .clickable(onClick = onClick)
            .padding(vertical = 4.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(1f)
                .clip(CircleShape)
                .background(Brush.linearGradient(listOf(ArtistAccentRed.copy(alpha = 0.22f), ArtistAccentOrange.copy(alpha = 0.24f)))),
            contentAlignment = Alignment.Center,
        ) {
            if (!thumbnailUrl.isNullOrBlank()) {
                AsyncImage(
                    model = thumbnailUrl.artworkAt(CARD_ART_PX),
                    contentDescription = name,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize(),
                )
            } else {
                Text(
                    text = name.firstOrNull()?.uppercase() ?: "A",
                    style = MaterialTheme.typography.headlineSmall.copy(fontWeight = FontWeight.Black),
                    color = MaterialTheme.colorScheme.primary,
                )
            }
        }
        Text(
            text = name,
            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.SemiBold),
            color = MaterialTheme.colorScheme.onBackground,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            textAlign = TextAlign.Center,
        )
    }
}

@Composable
private fun ArtistsSectionHeader(
    title: String,
    subtitle: String,
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = PAGE_GUTTER, end = PAGE_GUTTER, top = 16.dp, bottom = 4.dp),
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        Text(
            text = title,
            style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
            color = MaterialTheme.colorScheme.onBackground,
        )
        Text(
            text = subtitle,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}
