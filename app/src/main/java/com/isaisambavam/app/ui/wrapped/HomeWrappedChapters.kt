package com.isaisambavam.app.ui.wrapped

import android.animation.ValueAnimator
import android.content.Context
import android.provider.Settings
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.State
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil3.compose.AsyncImage
import com.isaisambavam.app.R
import com.isaisambavam.app.data.model.artworkAt
import com.isaisambavam.app.data.personal.PersonalProfileState
import com.isaisambavam.app.data.personal.WrappedAnalytics
import com.isaisambavam.app.data.personal.WrappedReport
import java.text.NumberFormat
import java.time.LocalDate
import java.util.Locale
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

private val WrapDark = Color(0xFF100605)
private val WrapDarkElevated = Color(0xFF1A0B08)
private val WrapOrange = Color(0xFFFF8A00)
private val WrapRed = Color(0xFFE52325)
private val WrapGlow = Color(0xFFFFAD68)

private val WrapDisplayFont = FontFamily(
    Font(R.font.sf_pro_display_regular, FontWeight.W400),
    Font(R.font.sf_pro_display_medium, FontWeight.W500),
    Font(R.font.sf_pro_display_semibold, FontWeight.W600),
    Font(R.font.sf_pro_display_bold, FontWeight.W700),
    Font(R.font.sf_pro_display_heavy, FontWeight.W900),
)

private fun isWrappedReducedMotion(context: Context): Boolean {
    val scale = runCatching {
        Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
    }.getOrDefault(1f)
    return scale == 0f || !ValueAnimator.areAnimatorsEnabled()
}

/**
 * Computes a smooth 0f..1f entrance progress driven directly by the item's
 * position inside [listState]. Reverses smoothly on upward scroll and stays at
 * 1f when reduced motion is enabled.
 */
@Composable
private fun rememberScrollProgress(
    listState: LazyListState,
    itemKey: String,
    reducedMotion: Boolean,
): State<Float> = remember(listState, itemKey, reducedMotion) {
    derivedStateOf {
        if (reducedMotion) return@derivedStateOf 1f
        val layoutInfo = listState.layoutInfo
        val viewportH = (layoutInfo.viewportEndOffset - layoutInfo.viewportStartOffset)
            .coerceAtLeast(1)
        val itemInfo = layoutInfo.visibleItemsInfo.firstOrNull { it.key == itemKey }
            ?: return@derivedStateOf 0f
        if (!listState.canScrollForward && itemInfo.offset <= viewportH * 0.72f) {
            return@derivedStateOf 1f
        }
        val entryPoint = viewportH * 0.96f
        val settledPoint = minOf(
            viewportH * 0.36f,
            (viewportH - itemInfo.size - 24).toFloat().coerceAtLeast(0f),
        )
        val linear = (entryPoint - itemInfo.offset) / (entryPoint - settledPoint).coerceAtLeast(1f)
        val clamped = linear.coerceIn(0f, 1f)
        // Smooth easeOutCubic curve for fluid chapter entrances without jitter
        val inv = 1f - clamped
        1f - inv * inv * inv
    }
}

/**
 * Appends the unified, scroll-driven ISAI Wrapped experience directly to the
 * bottom of Home's LazyColumn. Zero nested scrolling, lazy activation near bottom.
 */
fun LazyListScope.homeWrappedChapters(
    listState: LazyListState,
    report: WrappedReport?,
    profile: PersonalProfileState,
    onOpenShare: (WrappedReport) -> Unit,
) {
    val currentYear = LocalDate.now().year

    // Chapter 1 — Scroll-Triggered Cinematic Entrance & Year Reveal
    item(key = "wrapped-ch1-intro") {
        ChapterIntro(
            listState = listState,
            itemKey = "wrapped-ch1-intro",
            year = currentYear,
            hasData = report?.hasAnyListeningData == true,
            displayName = profile.displayName,
        )
    }

    if (report == null || !report.hasAnyListeningData) {
        return
    }

    // Chapter 2 — Listening Time
    item(key = "wrapped-ch2-time") {
        ChapterListeningTime(
            listState = listState,
            itemKey = "wrapped-ch2-time",
            report = report,
        )
    }

    // Chapter 3 — Top Song
    report.mostPlayedSong?.let { topSong ->
        item(key = "wrapped-ch3-song") {
            ChapterTopSong(
                listState = listState,
                itemKey = "wrapped-ch3-song",
                song = topSong.song,
                plays = topSong.plays,
                durationText = WrappedAnalytics.formatDurationReadable(topSong.ms / 60_000L),
            )
        }
    }

    // Chapter 4 — Top Artists
    if (report.topFiveArtists.isNotEmpty()) {
        item(key = "wrapped-ch4-artists") {
            ChapterTopArtists(
                listState = listState,
                itemKey = "wrapped-ch4-artists",
                artists = report.topFiveArtists.take(5).map { it.title to WrappedAnalytics.formatTrackDurationShort(it.ms) },
            )
        }
    }

    // Chapter 5 — Actual Most Listened Language
    report.mostListenedLanguage?.let { topLang ->
        item(key = "wrapped-ch5-language") {
            ChapterMusicLanguage(
                listState = listState,
                itemKey = "wrapped-ch5-language",
                nativeLabel = topLang.language.nativeLabel,
                englishName = topLang.language.englishName,
                plays = topLang.plays,
            )
        }
    }

    // Chapter 6 — Favourite Era / Decade
    report.favouriteDecade?.let { decade ->
        item(key = "wrapped-ch6-era") {
            ChapterFavouriteEra(
                listState = listState,
                itemKey = "wrapped-ch6-era",
                decade = decade,
                oldestTitle = report.oldestSong?.let { "${it.song.song.title} (${it.releaseYear})" },
                newestTitle = report.newestSong?.let { "${it.song.song.title} (${it.releaseYear})" },
            )
        }
    }

    // Chapter 7 — Cinematic Music Age Suspense Reveal (skipped gracefully if insufficient)
    if (report.musicAge.eligible && report.musicAge.musicAge != null) {
        item(key = "wrapped-ch7-music-age") {
            ChapterMusicAge(
                listState = listState,
                itemKey = "wrapped-ch7-music-age",
                report = report,
            )
        }
    }

    // Chapter 8 — Final Recap & Share
    item(key = "wrapped-ch8-recap") {
        ChapterFinalRecap(
            listState = listState,
            itemKey = "wrapped-ch8-recap",
            report = report,
            onShare = { onOpenShare(report) },
        )
    }
}

@Composable
private fun ChapterShell(
    listState: LazyListState,
    itemKey: String,
    accentAlpha: Float = 0.30f,
    topGlowRight: Boolean = false,
    content: @Composable (progress: Float, reducedMotion: Boolean) -> Unit,
) {
    val context = LocalContext.current
    val reducedMotion = remember(context) { isWrappedReducedMotion(context) }
    val progress by rememberScrollProgress(listState, itemKey, reducedMotion)

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 10.dp)
            .clip(RoundedCornerShape(30.dp))
            .background(WrapDark)
            .border(
                width = 1.dp,
                color = Color.White.copy(alpha = 0.09f),
                shape = RoundedCornerShape(30.dp),
            ),
    ) {
        Canvas(modifier = Modifier.matchParentSize()) {
            val w = size.width
            val h = size.height
            val p = progress
            val cx = if (topGlowRight) w * (0.85f - 0.12f * p) else w * (0.15f + 0.12f * p)
            drawCircle(
                brush = Brush.radialGradient(
                    listOf(WrapOrange.copy(alpha = accentAlpha * (0.4f + 0.6f * p)), Color.Transparent),
                    center = Offset(cx, h * 0.22f),
                    radius = w * 0.88f,
                ),
                center = Offset(cx, h * 0.22f),
                radius = w * 0.88f,
            )
            drawCircle(
                brush = Brush.radialGradient(
                    listOf(WrapRed.copy(alpha = accentAlpha * (0.35f + 0.65f * p)), Color.Transparent),
                    center = Offset(w - cx, h * 0.84f),
                    radius = w * 0.85f,
                ),
                center = Offset(w - cx, h * 0.84f),
                radius = w * 0.85f,
            )
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 24.dp, vertical = 38.dp),
        ) {
            content(progress, reducedMotion)
        }
    }
}

@Composable
private fun ChapterIntro(
    listState: LazyListState,
    itemKey: String,
    year: Int,
    hasData: Boolean,
    displayName: String,
) {
    ChapterShell(listState, itemKey, accentAlpha = 0.36f) { progress, _ ->
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .graphicsLayer {
                    alpha = (0.15f + 0.85f * progress).coerceIn(0f, 1f)
                    val s = 0.88f + 0.12f * progress
                    scaleX = s
                    scaleY = s
                    translationY = (1f - progress) * 32f
                },
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            // Scroll-reactive 7-bar music waveform
            Row(
                modifier = Modifier.height(42.dp),
                horizontalArrangement = Arrangement.spacedBy(5.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                listOf(12f, 22f, 34f, 42f, 30f, 20f, 12f).forEachIndexed { idx, baseH ->
                    val wave = 0.55f + 0.45f * abs(sin(progress * PI.toFloat() * 1.6f + idx * 0.7f))
                    Box(
                        modifier = Modifier
                            .width(5.dp)
                            .height((baseH * wave).dp)
                            .clip(CircleShape)
                            .background(Brush.verticalGradient(listOf(WrapOrange, WrapRed))),
                    )
                }
            }
            Spacer(Modifier.height(22.dp))
            Text(
                text = "YOUR MUSIC.\nYOUR YEAR.\nYOUR STORY.",
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W900,
                fontSize = 36.sp,
                lineHeight = 40.sp,
                textAlign = TextAlign.Center,
                color = Color.White,
            )
            Spacer(Modifier.height(14.dp))
            Text(
                text = "CasCade WRAPPED $year",
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W900,
                fontSize = 22.sp,
                letterSpacing = 2.sp,
                style = TextStyle(brush = Brush.horizontalGradient(listOf(WrapRed, WrapOrange))),
            )
            Spacer(Modifier.height(10.dp))
            Text(
                text = if (hasData) {
                    if (displayName.isNotBlank()) {
                        "Keep scrolling to unfold $displayName's $year sound story"
                    } else {
                        "Keep scrolling to unfold your $year sound story"
                    }
                } else {
                    "Play your favourite songs to unlock your personal $year recap"
                },
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W500,
                fontSize = 14.sp,
                color = Color.White.copy(alpha = 0.76f),
                textAlign = TextAlign.Center,
            )
        }
    }
}

@Composable
private fun ChapterListeningTime(
    listState: LazyListState,
    itemKey: String,
    report: WrappedReport,
) {
    ChapterShell(listState, itemKey, topGlowRight = true) { progress, _ ->
        val formatted = remember(report.totalMinutes) {
            NumberFormat.getNumberInstance(Locale.US).format(report.totalMinutes)
        }
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .graphicsLayer {
                    alpha = (0.25f + 0.75f * progress).coerceIn(0f, 1f)
                    val s = 0.94f + 0.06f * progress
                    scaleX = s
                    scaleY = s
                    translationY = (1f - progress) * 20f
                },
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = "LISTENING TIME",
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W800,
                fontSize = 12.sp,
                letterSpacing = 2.sp,
                color = WrapGlow,
            )
            Spacer(Modifier.height(14.dp))
            Text(
                text = formatted,
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W900,
                fontSize = 64.sp,
                style = TextStyle(brush = Brush.linearGradient(listOf(WrapOrange, WrapRed))),
            )
            Text(
                text = if (report.totalMinutes == 1L) "MINUTE" else "MINUTES",
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W900,
                fontSize = 22.sp,
                letterSpacing = 3.sp,
                color = Color.White,
            )
            Spacer(Modifier.height(10.dp))
            Text(
                text = "${WrappedAnalytics.formatDurationReadable(report.totalMinutes)} · Every beat counts.",
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W500,
                fontSize = 14.5.sp,
                color = Color.White.copy(alpha = 0.8f),
                textAlign = TextAlign.Center,
            )
        }
    }
}

@Composable
private fun ChapterTopSong(
    listState: LazyListState,
    itemKey: String,
    song: com.isaisambavam.app.data.model.Song,
    plays: Int,
    durationText: String,
) {
    ChapterShell(listState, itemKey) { progress, _ ->
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .graphicsLayer {
                    alpha = progress
                },
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = "YOUR TOP SONG",
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W800,
                fontSize = 12.sp,
                letterSpacing = 2.sp,
                color = WrapGlow,
            )
            Spacer(Modifier.height(18.dp))
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = WrapDarkElevated,
                border = BorderStroke(1.5.dp, Brush.linearGradient(listOf(WrapRed, WrapOrange))),
                modifier = Modifier
                    .size(190.dp)
                    .graphicsLayer {
                        val s = 0.86f + 0.14f * progress
                        scaleX = s
                        scaleY = s
                        translationY = (1f - progress) * 24f
                    },
            ) {
                AsyncImage(
                    model = song.artworkAt(544),
                    contentDescription = song.title,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize(),
                )
            }
            Spacer(Modifier.height(18.dp))
            Text(
                text = song.title,
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W900,
                fontSize = 26.sp,
                lineHeight = 30.sp,
                color = Color.White,
                textAlign = TextAlign.Center,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
            )
            Spacer(Modifier.height(4.dp))
            Text(
                text = song.artist,
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W600,
                fontSize = 16.sp,
                color = WrapGlow,
                textAlign = TextAlign.Center,
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = "${WrappedAnalytics.formatPlayCount(plays)} · $durationText",
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W500,
                fontSize = 13.5.sp,
                color = Color.White.copy(alpha = 0.72f),
            )
        }
    }
}

@Composable
private fun ChapterTopArtists(
    listState: LazyListState,
    itemKey: String,
    artists: List<Pair<String, String>>,
) {
    ChapterShell(listState, itemKey, topGlowRight = true) { progress, _ ->
        Column(
            modifier = Modifier.fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(
                text = "YOUR FAVOURITE ARTISTS",
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W800,
                fontSize = 12.sp,
                letterSpacing = 2.sp,
                color = WrapGlow,
            )
            artists.forEachIndexed { idx, (name, mins) ->
                val itemProgress = ((progress * 1.45f) - idx * 0.11f).coerceIn(0f, 1f)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .graphicsLayer {
                            alpha = itemProgress
                            translationX = (1f - itemProgress) * 34f
                        },
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Text(
                        text = "${idx + 1}",
                        fontFamily = WrapDisplayFont,
                        fontWeight = FontWeight.W900,
                        fontSize = if (idx == 0) 30.sp else 22.sp,
                        style = TextStyle(brush = Brush.linearGradient(listOf(WrapOrange, WrapRed))),
                        modifier = Modifier.width(28.dp),
                    )
                    Text(
                        text = name,
                        fontFamily = WrapDisplayFont,
                        fontWeight = if (idx == 0) FontWeight.W900 else FontWeight.W700,
                        fontSize = if (idx == 0) 22.sp else 17.sp,
                        color = Color.White,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f),
                    )
                    Text(
                        text = mins,
                        fontFamily = WrapDisplayFont,
                        fontWeight = FontWeight.W600,
                        fontSize = 13.sp,
                        color = Color.White.copy(alpha = 0.65f),
                    )
                }
            }
        }
    }
}

@Composable
private fun ChapterMusicLanguage(
    listState: LazyListState,
    itemKey: String,
    nativeLabel: String,
    englishName: String,
    plays: Int,
) {
    ChapterShell(listState, itemKey) { progress, _ ->
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .graphicsLayer {
                    alpha = progress
                    val s = 0.88f + 0.12f * progress
                    scaleX = s
                    scaleY = s
                },
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = "YOUR MUSIC LANGUAGE",
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W800,
                fontSize = 12.sp,
                letterSpacing = 2.sp,
                color = WrapGlow,
            )
            Spacer(Modifier.height(16.dp))
            Text(
                text = nativeLabel,
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W900,
                fontSize = 54.sp,
                textAlign = TextAlign.Center,
                style = TextStyle(brush = Brush.linearGradient(listOf(WrapOrange, WrapRed))),
            )
            if (nativeLabel != englishName) {
                Spacer(Modifier.height(6.dp))
                Text(
                    text = englishName,
                    fontFamily = WrapDisplayFont,
                    fontWeight = FontWeight.W700,
                    fontSize = 22.sp,
                    color = Color.White,
                )
            }
            Spacer(Modifier.height(10.dp))
            Text(
                text = "Your most listened sound · ${WrappedAnalytics.formatPlayCount(plays)}",
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W500,
                fontSize = 14.sp,
                color = Color.White.copy(alpha = 0.74f),
            )
        }
    }
}

@Composable
private fun ChapterFavouriteEra(
    listState: LazyListState,
    itemKey: String,
    decade: Int,
    oldestTitle: String?,
    newestTitle: String?,
) {
    ChapterShell(listState, itemKey, topGlowRight = true) { progress, _ ->
        Box(modifier = Modifier.fillMaxWidth()) {
            Canvas(modifier = Modifier.matchParentSize()) {
                val c = Offset(size.width * 0.84f, size.height * 0.30f)
                drawCircle(
                    color = WrapOrange.copy(alpha = 0.18f * progress),
                    radius = 56.dp.toPx(),
                    center = c,
                    style = Stroke(width = 2.dp.toPx()),
                )
                drawCircle(
                    color = WrapRed.copy(alpha = 0.15f * progress),
                    radius = 78.dp.toPx(),
                    center = c,
                    style = Stroke(width = 1.5.dp.toPx()),
                )
            }
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .graphicsLayer {
                        alpha = progress
                        translationY = (1f - progress) * 24f
                    },
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(
                    text = "YOUR FAVOURITE ERA",
                    fontFamily = WrapDisplayFont,
                    fontWeight = FontWeight.W800,
                    fontSize = 12.sp,
                    letterSpacing = 2.sp,
                    color = WrapGlow,
                )
                Spacer(Modifier.height(12.dp))
                Text(
                    text = "${decade}s",
                    fontFamily = WrapDisplayFont,
                    fontWeight = FontWeight.W900,
                    fontSize = 68.sp,
                    style = TextStyle(brush = Brush.linearGradient(listOf(WrapRed, WrapOrange))),
                )
                oldestTitle?.let {
                    Spacer(Modifier.height(10.dp))
                    Text("Oldest gem: $it", fontSize = 13.sp, color = Color.White.copy(alpha = 0.82f), textAlign = TextAlign.Center)
                }
                newestTitle?.let {
                    Spacer(Modifier.height(4.dp))
                    Text("Freshest drop: $it", fontSize = 13.sp, color = Color.White.copy(alpha = 0.82f), textAlign = TextAlign.Center)
                }
            }
        }
    }
}

@Composable
private fun ChapterMusicAge(
    listState: LazyListState,
    itemKey: String,
    report: WrappedReport,
) {
    val ageRes = report.musicAge
    val targetAge = ageRes.musicAge ?: return
    ChapterShell(listState, itemKey, accentAlpha = 0.40f) { progress, _ ->
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .graphicsLayer {
                    alpha = (0.25f + 0.75f * progress).coerceIn(0f, 1f)
                    translationY = (1f - progress) * 18f
                },
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = "LISTENING AGE",
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W800,
                fontSize = 12.sp,
                letterSpacing = 2.4.sp,
                color = WrapGlow,
            )
            Spacer(Modifier.height(12.dp))
            Text(
                text = targetAge.toString(),
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W900,
                fontSize = 86.sp,
                style = TextStyle(brush = Brush.linearGradient(listOf(WrapRed, WrapOrange))),
                modifier = Modifier.graphicsLayer {
                    val s = 0.94f + 0.06f * progress
                    scaleX = s
                    scaleY = s
                },
            )
            ageRes.averageSongAge?.let { avg ->
                Text(
                    text = "Average Song Age: ${String.format(Locale.US, "%.1f", avg)} years",
                    fontFamily = WrapDisplayFont,
                    fontWeight = FontWeight.W600,
                    fontSize = 14.5.sp,
                    color = Color.White,
                )
            }
            report.ageComparison?.let { cmp ->
                val absDiff = abs(cmp.differenceYears)
                Spacer(Modifier.height(10.dp))
                Text(
                    text = "Actual Age ${cmp.actualAge} · Music Age ${cmp.musicAge} ($absDiff yrs diff)",
                    fontFamily = WrapDisplayFont,
                    fontWeight = FontWeight.W700,
                    fontSize = 14.sp,
                    color = WrapGlow,
                    textAlign = TextAlign.Center,
                )
            }
            report.eraPersonality?.let { era ->
                Spacer(Modifier.height(12.dp))
                Text(
                    text = era.title,
                    fontFamily = WrapDisplayFont,
                    fontWeight = FontWeight.W900,
                    fontSize = 22.sp,
                    color = Color.White,
                    textAlign = TextAlign.Center,
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    text = era.message,
                    fontFamily = WrapDisplayFont,
                    fontWeight = FontWeight.W500,
                    fontSize = 14.sp,
                    color = Color.White.copy(alpha = 0.78f),
                    textAlign = TextAlign.Center,
                )
            }
        }
    }
}

@Composable
private fun ChapterFinalRecap(
    listState: LazyListState,
    itemKey: String,
    report: WrappedReport,
    onShare: () -> Unit,
) {
    ChapterShell(listState, itemKey, topGlowRight = true, accentAlpha = 0.36f) { progress, _ ->
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .graphicsLayer {
                    alpha = progress
                    translationY = (1f - progress) * 24f
                },
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = "GOOD MUSIC.\nGREAT MEMORIES.",
                fontFamily = WrapDisplayFont,
                fontWeight = FontWeight.W900,
                fontSize = 30.sp,
                lineHeight = 34.sp,
                textAlign = TextAlign.Center,
                style = TextStyle(brush = Brush.linearGradient(listOf(WrapOrange, WrapRed))),
            )
            Spacer(Modifier.height(18.dp))
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                RecapLine("Listening Time", WrappedAnalytics.formatDurationReadable(report.totalMinutes))
                report.mostPlayedSong?.let { RecapLine("Top Song", it.song.title) }
                report.topFiveArtists.firstOrNull()?.let { RecapLine("Top Artist", it.title) }
                report.mostListenedLanguage?.let { RecapLine("Favourite Language", it.language.englishName) }
                report.favouriteDecade?.let { RecapLine("Favourite Era", "${it}s") }
                if (report.musicAge.eligible && report.musicAge.musicAge != null) {
                    RecapLine("Music Age", "${report.musicAge.musicAge}")
                }
            }
            Spacer(Modifier.height(22.dp))
            Button(
                onClick = onShare,
                shape = CircleShape,
                colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent, contentColor = Color.White),
                contentPadding = PaddingValues(),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
                    .clip(CircleShape)
                    .background(Brush.horizontalGradient(listOf(WrapRed, WrapOrange))),
            ) {
                Text("Share Wrapped", fontFamily = WrapDisplayFont, fontWeight = FontWeight.W800, fontSize = 15.5.sp)
            }
            Spacer(Modifier.height(20.dp))
            Text("CasCade", fontFamily = WrapDisplayFont, fontWeight = FontWeight.W800, fontSize = 14.sp, color = Color.White)
            Text("by Niranjan", fontFamily = WrapDisplayFont, fontWeight = FontWeight.W500, fontSize = 12.5.sp, color = WrapGlow)
        }
    }
}

@Composable
private fun RecapLine(label: String, value: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(label, fontFamily = WrapDisplayFont, fontSize = 13.5.sp, color = Color.White.copy(alpha = 0.68f))
        Text(
            text = value,
            fontFamily = WrapDisplayFont,
            fontWeight = FontWeight.W800,
            fontSize = 14.5.sp,
            color = Color.White,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}
