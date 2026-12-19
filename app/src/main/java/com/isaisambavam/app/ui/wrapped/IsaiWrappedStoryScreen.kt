package com.isaisambavam.app.ui.wrapped

import android.animation.ValueAnimator
import android.content.Context
import android.provider.Settings
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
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
import com.isaisambavam.app.data.personal.MusicAgeResult
import com.isaisambavam.app.data.personal.PersonalProfileState
import com.isaisambavam.app.data.personal.WrappedAnalytics
import com.isaisambavam.app.data.personal.WrappedReport
import com.isaisambavam.app.ui.icons.SfIcons
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

private val StoryBgDark = Color(0xFF100605)
private val StoryOrange = Color(0xFFFF8A00)
private val StoryRed = Color(0xFFE52325)
private val StorySoftGlow = Color(0xFFFFAD68)
private val StoryDisplayFont = FontFamily(
    Font(R.font.sf_pro_display_regular, FontWeight.W400),
    Font(R.font.sf_pro_display_medium, FontWeight.W500),
    Font(R.font.sf_pro_display_semibold, FontWeight.W600),
    Font(R.font.sf_pro_display_bold, FontWeight.W700),
    Font(R.font.sf_pro_display_heavy, FontWeight.W900),
)

private enum class WrappedSlideKind {
    INTRO,
    LISTENING_TIME,
    MOST_PLAYED_SONG,
    TOP_ARTISTS,
    FAVOURITE_LANGUAGE,
    FAVOURITE_DECADE,
    MUSIC_AGE_REVEAL,
    AGE_COMPARISON,
    ERA_PERSONALITY,
    FINAL_SUMMARY,
}

private fun buildStorySlides(report: WrappedReport): List<WrappedSlideKind> = buildList {
    add(WrappedSlideKind.INTRO)
    if (report.hasAnyListeningData) add(WrappedSlideKind.LISTENING_TIME)
    if (report.mostPlayedSong != null) add(WrappedSlideKind.MOST_PLAYED_SONG)
    if (report.topFiveArtists.isNotEmpty()) add(WrappedSlideKind.TOP_ARTISTS)
    if (report.mostListenedLanguage != null) add(WrappedSlideKind.FAVOURITE_LANGUAGE)
    if (report.favouriteDecade != null) add(WrappedSlideKind.FAVOURITE_DECADE)
    add(WrappedSlideKind.MUSIC_AGE_REVEAL)
    if (report.ageComparison != null) add(WrappedSlideKind.AGE_COMPARISON)
    if (report.eraPersonality != null) add(WrappedSlideKind.ERA_PERSONALITY)
    add(WrappedSlideKind.FINAL_SUMMARY)
}

private fun isReducedMotionEnabled(context: Context): Boolean {
    val scale = runCatching {
        Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
    }.getOrDefault(1f)
    return scale == 0f || !ValueAnimator.areAnimatorsEnabled()
}

/**
 * Full-screen 10-slide animated story experience for ISAI Wrapped.
 * Respects reduced-motion settings and never starts music playback automatically.
 */
@Composable
fun IsaiWrappedStoryScreen(
    report: WrappedReport,
    profile: PersonalProfileState,
    onOpenShare: () -> Unit,
    onExit: () -> Unit,
) {
    BackHandler(onBack = onExit)

    val context = LocalContext.current
    val reducedMotion = remember(context) { isReducedMotionEnabled(context) }
    val slides = remember(report) { buildStorySlides(report) }

    var currentIndex by remember { mutableIntStateOf(0) }
    var paused by remember { mutableStateOf(false) }
    var replaySeed by remember { mutableIntStateOf(0) }
    var slideProgress by remember { mutableFloatStateOf(0f) }

    LaunchedEffect(currentIndex, paused, replaySeed, slides.size) {
        if (paused) return@LaunchedEffect
        val slideDurationMs = when (slides.getOrNull(currentIndex)) {
            WrappedSlideKind.MUSIC_AGE_REVEAL -> 6500L
            WrappedSlideKind.FINAL_SUMMARY -> 8000L
            else -> 4800L
        }
        val stepMs = 40L
        var elapsed = (slideProgress * slideDurationMs).toLong()
        while (elapsed < slideDurationMs && !paused) {
            delay(stepMs)
            elapsed += stepMs
            slideProgress = (elapsed.toFloat() / slideDurationMs).coerceIn(0f, 1f)
        }
        if (!paused && currentIndex < slides.lastIndex) {
            slideProgress = 0f
            currentIndex += 1
        }
    }

    val goPrev = {
        slideProgress = 0f
        if (currentIndex > 0) currentIndex -= 1 else replaySeed += 1
    }
    val goNext = {
        slideProgress = 0f
        if (currentIndex < slides.lastIndex) currentIndex += 1 else onExit()
    }
    val replayAll = {
        slideProgress = 0f
        paused = false
        currentIndex = 0
        replaySeed += 1
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(StoryBgDark),
    ) {
        StoryCinematicBackdrop(
            slideIndex = currentIndex,
            reducedMotion = reducedMotion,
        )

        // Left / right tap zones for story navigation
        Row(modifier = Modifier.fillMaxSize()) {
            Box(
                modifier = Modifier
                    .weight(0.32f)
                    .fillMaxHeight()
                    .clickable(
                        interactionSource = remember { MutableInteractionSource() },
                        indication = null,
                        onClick = goPrev,
                    ),
            )
            Box(
                modifier = Modifier
                    .weight(0.36f)
                    .fillMaxHeight()
                    .clickable(
                        interactionSource = remember { MutableInteractionSource() },
                        indication = null,
                        onClick = { paused = !paused },
                    ),
            )
            Box(
                modifier = Modifier
                    .weight(0.32f)
                    .fillMaxHeight()
                    .clickable(
                        interactionSource = remember { MutableInteractionSource() },
                        indication = null,
                        onClick = goNext,
                    ),
            )
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(horizontal = 20.dp, vertical = 12.dp),
        ) {
            // Segmented story progress bars
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(5.dp),
            ) {
                slides.forEachIndexed { idx, _ ->
                    val fill = when {
                        idx < currentIndex -> 1f
                        idx == currentIndex -> slideProgress
                        else -> 0f
                    }
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .height(3.5.dp)
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.22f)),
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth(fill)
                                .fillMaxHeight()
                                .background(Brush.horizontalGradient(listOf(StoryRed, StoryOrange))),
                        )
                    }
                }
            }

            Spacer(Modifier.height(10.dp))

            // Header controls: label, Pause/Play, Replay, Exit
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(
                    text = "CasCade WRAPPED · ${report.periodTitle.uppercase()}",
                    fontFamily = StoryDisplayFont,
                    fontWeight = FontWeight.W800,
                    fontSize = 12.sp,
                    letterSpacing = 1.6.sp,
                    color = StorySoftGlow,
                )
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    IconButton(onClick = { paused = !paused }) {
                        Icon(
                            imageVector = if (paused) SfIcons.Play else Icons.Rounded.Pause,
                            contentDescription = if (paused) "Resume" else "Pause",
                            tint = Color.White,
                        )
                    }
                    IconButton(onClick = replayAll) {
                        Icon(
                            imageVector = SfIcons.Cached,
                            contentDescription = "Replay",
                            tint = Color.White,
                        )
                    }
                    IconButton(onClick = onExit) {
                        Icon(
                            imageVector = SfIcons.Close,
                            contentDescription = "Exit",
                            tint = Color.White,
                        )
                    }
                }
            }

            // Slide Content
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentAlignment = Alignment.Center,
            ) {
                val activeSlide = slides.getOrElse(currentIndex) { WrappedSlideKind.FINAL_SUMMARY }
                AnimatedContent(
                    targetState = activeSlide to replaySeed,
                    transitionSpec = {
                        if (reducedMotion) {
                            fadeIn(tween(0)) togetherWith fadeOut(tween(0))
                        } else {
                            (fadeIn(tween(340)) + slideInVertically { it / 14 }) togetherWith fadeOut(tween(220))
                        }
                    },
                    label = "wrapped_story_slide",
                ) { (slide, _) ->
                    when (slide) {
                        WrappedSlideKind.INTRO -> SlideIntro(report, profile, reducedMotion)
                        WrappedSlideKind.LISTENING_TIME -> SlideListeningTime(report)
                        WrappedSlideKind.MOST_PLAYED_SONG -> SlideMostPlayedSong(report)
                        WrappedSlideKind.TOP_ARTISTS -> SlideTopArtists(report)
                        WrappedSlideKind.FAVOURITE_LANGUAGE -> SlideFavouriteLanguage(report)
                        WrappedSlideKind.FAVOURITE_DECADE -> SlideFavouriteDecade(report)
                        WrappedSlideKind.MUSIC_AGE_REVEAL -> SlideMusicAgeReveal(report, reducedMotion)
                        WrappedSlideKind.AGE_COMPARISON -> SlideAgeComparison(report, reducedMotion)
                        WrappedSlideKind.ERA_PERSONALITY -> SlideEraPersonality(report)
                        WrappedSlideKind.FINAL_SUMMARY -> SlideFinalSummary(report, profile, onOpenShare, replayAll)
                    }
                }
            }

            // Bottom Prev / Next navigation pill bar
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Surface(
                    shape = CircleShape,
                    color = Color.White.copy(alpha = 0.10f),
                    modifier = Modifier.clip(CircleShape).clickable(onClick = goPrev),
                ) {
                    Text(
                        text = if (currentIndex == 0) "Restart" else "Previous",
                        fontFamily = StoryDisplayFont,
                        fontWeight = FontWeight.W600,
                        fontSize = 13.sp,
                        color = Color.White,
                        modifier = Modifier.padding(horizontal = 16.dp, vertical = 9.dp),
                    )
                }

                Text(
                    text = "${currentIndex + 1} / ${slides.size}",
                    fontFamily = StoryDisplayFont,
                    fontWeight = FontWeight.W600,
                    fontSize = 12.5.sp,
                    color = Color.White.copy(alpha = 0.65f),
                )

                Surface(
                    shape = CircleShape,
                    color = StoryOrange.copy(alpha = 0.24f),
                    border = BorderStroke(1.dp, StoryOrange.copy(alpha = 0.5f)),
                    modifier = Modifier.clip(CircleShape).clickable(onClick = goNext),
                ) {
                    Text(
                        text = if (currentIndex == slides.lastIndex) "Done" else "Next",
                        fontFamily = StoryDisplayFont,
                        fontWeight = FontWeight.W700,
                        fontSize = 13.sp,
                        color = Color.White,
                        modifier = Modifier.padding(horizontal = 18.dp, vertical = 9.dp),
                    )
                }
            }
        }
    }
}

@Composable
private fun StoryCinematicBackdrop(slideIndex: Int, reducedMotion: Boolean) {
    Canvas(modifier = Modifier.fillMaxSize()) {
        val w = size.width
        val h = size.height
        val drift = if (reducedMotion) 0f else (slideIndex % 3) * 0.08f
        drawRect(StoryBgDark)
        drawCircle(
            brush = Brush.radialGradient(
                listOf(StoryOrange.copy(alpha = 0.34f), Color.Transparent),
                center = Offset(w * (0.2f + drift), h * 0.18f),
                radius = w * 0.9f,
            ),
            center = Offset(w * (0.2f + drift), h * 0.18f),
            radius = w * 0.9f,
        )
        drawCircle(
            brush = Brush.radialGradient(
                listOf(StoryRed.copy(alpha = 0.32f), Color.Transparent),
                center = Offset(w * (0.85f - drift), h * 0.84f),
                radius = w * 0.85f,
            ),
            center = Offset(w * (0.85f - drift), h * 0.84f),
            radius = w * 0.85f,
        )
    }
}

@Composable
private fun SlideIntro(
    report: WrappedReport,
    profile: PersonalProfileState,
    reducedMotion: Boolean,
) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        AnimatedStoryWaveform(reducedMotion)
        Spacer(Modifier.height(26.dp))
        Text(
            text = if (profile.displayName.isNotBlank()) {
                "${profile.displayName.uppercase()}'S\nCasCade WRAPPED"
            } else {
                "YOUR\nCasCade WRAPPED"
            },
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W900,
            fontSize = 40.sp,
            lineHeight = 44.sp,
            textAlign = TextAlign.Center,
            style = TextStyle(brush = Brush.linearGradient(listOf(StoryRed, StoryOrange))),
        )
        Spacer(Modifier.height(14.dp))
        Text(
            text = "${report.periodTitle} · Powered by your local listening moments",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W500,
            fontSize = 16.sp,
            color = Color.White.copy(alpha = 0.82f),
            textAlign = TextAlign.Center,
        )
    }
}

@Composable
private fun SlideListeningTime(report: WrappedReport) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(
            text = "TOTAL LISTENING TIME",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W800,
            fontSize = 13.sp,
            letterSpacing = 2.sp,
            color = StorySoftGlow,
        )
        Spacer(Modifier.height(16.dp))
        Text(
            text = "${report.totalMinutes}",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W900,
            fontSize = 72.sp,
            style = TextStyle(brush = Brush.linearGradient(listOf(StoryOrange, StoryRed))),
        )
        Text(
            text = if (report.totalMinutes == 1L) "minute of pure music" else "minutes of pure music",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W700,
            fontSize = 22.sp,
            color = Color.White,
        )
        Spacer(Modifier.height(22.dp))
        Text(
            text = "${WrappedAnalytics.formatDurationReadable(report.totalMinutes)} · ${WrappedAnalytics.formatPlayCount(report.totalPlays)} · ${report.uniqueSongs} songs",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W500,
            fontSize = 15.sp,
            color = Color.White.copy(alpha = 0.78f),
            textAlign = TextAlign.Center,
        )
    }
}

@Composable
private fun SlideMostPlayedSong(report: WrappedReport) {
    val topSong = report.mostPlayedSong ?: return
    Column(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(
            text = "YOUR #1 SONG",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W800,
            fontSize = 13.sp,
            letterSpacing = 2.sp,
            color = StorySoftGlow,
        )
        Spacer(Modifier.height(20.dp))
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = Color.White.copy(alpha = 0.08f),
            border = BorderStroke(1.dp, StoryOrange.copy(alpha = 0.45f)),
            modifier = Modifier.size(196.dp),
        ) {
            AsyncImage(
                model = topSong.song.artworkAt(544),
                contentDescription = topSong.song.title,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize(),
            )
        }
        Spacer(Modifier.height(20.dp))
        Text(
            text = topSong.song.title,
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W900,
            fontSize = 28.sp,
            lineHeight = 32.sp,
            color = Color.White,
            textAlign = TextAlign.Center,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
        )
        Spacer(Modifier.height(6.dp))
        Text(
            text = topSong.song.artist,
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W600,
            fontSize = 17.sp,
            color = StorySoftGlow,
            textAlign = TextAlign.Center,
        )
        Spacer(Modifier.height(12.dp))
        Text(
            text = "${WrappedAnalytics.formatPlayCount(topSong.plays)} · ${WrappedAnalytics.formatTrackDurationShort(topSong.ms)}",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W500,
            fontSize = 14.sp,
            color = Color.White.copy(alpha = 0.72f),
        )
    }
}

@Composable
private fun SlideTopArtists(report: WrappedReport) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(
            text = "YOUR TOP ARTISTS",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W800,
            fontSize = 13.sp,
            letterSpacing = 2.sp,
            color = StorySoftGlow,
        )
        Spacer(Modifier.height(18.dp))
        Column(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            report.topFiveArtists.forEachIndexed { idx, artist ->
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = Color.White.copy(alpha = if (idx == 0) 0.14f else 0.08f),
                    border = if (idx == 0) BorderStroke(1.dp, StoryOrange.copy(alpha = 0.55f)) else null,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                    ) {
                        Text(
                            text = "#${idx + 1}",
                            fontFamily = StoryDisplayFont,
                            fontWeight = FontWeight.W900,
                            fontSize = 20.sp,
                            color = StoryOrange,
                        )
                        Text(
                            text = artist.title,
                            fontFamily = StoryDisplayFont,
                            fontWeight = FontWeight.W700,
                            fontSize = 17.sp,
                            color = Color.White,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.weight(1f),
                        )
                        Text(
                            text = WrappedAnalytics.formatTrackDurationShort(artist.ms),
                            fontFamily = StoryDisplayFont,
                            fontWeight = FontWeight.W600,
                            fontSize = 14.sp,
                            color = Color.White.copy(alpha = 0.7f),
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SlideFavouriteLanguage(report: WrappedReport) {
    val top = report.mostListenedLanguage ?: return
    Column(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(
            text = "YOUR SOUND LANGUAGE",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W800,
            fontSize = 13.sp,
            letterSpacing = 2.sp,
            color = StorySoftGlow,
        )
        Spacer(Modifier.height(18.dp))
        Text(
            text = top.language.nativeLabel,
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W900,
            fontSize = 50.sp,
            textAlign = TextAlign.Center,
            style = TextStyle(brush = Brush.linearGradient(listOf(StoryOrange, StoryRed))),
        )
        if (top.language.nativeLabel != top.language.englishName) {
            Spacer(Modifier.height(6.dp))
            Text(
                text = top.language.englishName,
                fontFamily = StoryDisplayFont,
                fontWeight = FontWeight.W700,
                fontSize = 24.sp,
                color = Color.White,
            )
        }
        Spacer(Modifier.height(14.dp))
        Text(
            text = "${WrappedAnalytics.formatDurationReadable(top.ms / 60_000L)} across ${WrappedAnalytics.formatPlayCount(top.plays)}",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W500,
            fontSize = 15.sp,
            color = Color.White.copy(alpha = 0.78f),
        )
    }
}

@Composable
private fun SlideFavouriteDecade(report: WrappedReport) {
    val decade = report.favouriteDecade ?: return
    Column(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(
            text = "YOUR FAVOURITE DECADE",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W800,
            fontSize = 13.sp,
            letterSpacing = 2.sp,
            color = StorySoftGlow,
        )
        Spacer(Modifier.height(16.dp))
        Text(
            text = "${decade}s",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W900,
            fontSize = 68.sp,
            style = TextStyle(brush = Brush.linearGradient(listOf(StoryRed, StoryOrange))),
        )
        Spacer(Modifier.height(20.dp))
        report.oldestSong?.let { oldest ->
            Text(
                text = "Oldest vibe: ${oldest.song.song.title} (${oldest.releaseYear})",
                fontFamily = StoryDisplayFont,
                fontWeight = FontWeight.W600,
                fontSize = 14.5.sp,
                color = Color.White.copy(alpha = 0.85f),
                textAlign = TextAlign.Center,
            )
            Spacer(Modifier.height(8.dp))
        }
        report.newestSong?.let { newest ->
            Text(
                text = "Freshest track: ${newest.song.song.title} (${newest.releaseYear})",
                fontFamily = StoryDisplayFont,
                fontWeight = FontWeight.W600,
                fontSize = 14.5.sp,
                color = Color.White.copy(alpha = 0.85f),
                textAlign = TextAlign.Center,
            )
        }
    }
}

/**
 * Slide 7: Cinematic Music Age suspense reveal.
 * Cycles rapidly through release years and slows down into the calculated Music Age,
 * accompanied by abstract vinyl artwork, animated waveform bars, and subtle particles.
 */
@Composable
private fun SlideMusicAgeReveal(
    report: WrappedReport,
    reducedMotion: Boolean,
) {
    val ageResult = report.musicAge
    if (!ageResult.eligible || ageResult.musicAge == null) {
        Column(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            AnimatedStoryWaveform(reducedMotion)
            Spacer(Modifier.height(20.dp))
            Text(
                text = "MUSIC AGE",
                fontFamily = StoryDisplayFont,
                fontWeight = FontWeight.W800,
                fontSize = 14.sp,
                letterSpacing = 2.sp,
                color = StorySoftGlow,
            )
            Spacer(Modifier.height(14.dp))
            Text(
                text = MusicAgeResult.INSUFFICIENT_DATA_MESSAGE,
                fontFamily = StoryDisplayFont,
                fontWeight = FontWeight.W700,
                fontSize = 20.sp,
                lineHeight = 28.sp,
                color = Color.White,
                textAlign = TextAlign.Center,
            )
        }
        return
    }

    val targetAge = ageResult.musicAge
    var cyclingValue by remember(targetAge) { mutableIntStateOf(if (reducedMotion) targetAge else 1990) }
    var revealed by remember(targetAge) { mutableStateOf(reducedMotion) }
    val scaleAnim = remember { Animatable(if (reducedMotion) 1f else 0.72f) }
    val particleAnim = remember { Animatable(if (reducedMotion) 1f else 0f) }

    LaunchedEffect(targetAge, reducedMotion) {
        if (!reducedMotion) {
            revealed = false
            // Phase A: fast decade/year cycle gradually slowing down
            val sequence = listOf(1978, 1986, 1994, 2001, 2008, 2014, 2019, 2024, 1999, 2006, 2012)
            sequence.forEachIndexed { idx, year ->
                cyclingValue = year
                delay(70L + idx * 22L)
            }
            // Phase B: final countdown slowdown into calculated Music Age
            listOf(targetAge - 6, targetAge + 4, targetAge - 2, targetAge + 1).forEachIndexed { idx, v ->
                cyclingValue = v.coerceAtLeast(18)
                delay(150L + idx * 55L)
            }
            cyclingValue = targetAge
            revealed = true
            launch {
                scaleAnim.animateTo(
                    1f,
                    spring(dampingRatio = Spring.DampingRatioMediumBouncy, stiffness = Spring.StiffnessMediumLow),
                )
            }
            particleAnim.animateTo(1f, tween(1100, easing = FastOutSlowInEasing))
        }
    }

    Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        // Abstract vinyl artwork halo + celebration particles behind reveal
        Canvas(modifier = Modifier.fillMaxSize()) {
            val center = Offset(size.width * 0.5f, size.height * 0.44f)
            drawCircle(
                color = StoryOrange.copy(alpha = 0.14f),
                radius = 128.dp.toPx(),
                center = center,
                style = Stroke(width = 2.dp.toPx()),
            )
            drawCircle(
                color = StoryRed.copy(alpha = 0.12f),
                radius = 160.dp.toPx(),
                center = center,
                style = Stroke(width = 1.5.dp.toPx()),
            )
            if (revealed && !reducedMotion) {
                val p = particleAnim.value
                val a = (1f - p * 0.65f).coerceIn(0f, 0.75f)
                for (i in 0 until 14) {
                    val ang = (i / 14f) * 2f * PI.toFloat()
                    val dist = (70f + (i % 3) * 48f) * p
                    drawCircle(
                        color = if (i % 2 == 0) StoryOrange.copy(alpha = a) else StoryRed.copy(alpha = a),
                        radius = (3f + (i % 3) * 1.5f).dp.toPx(),
                        center = Offset(center.x + cos(ang) * dist, center.y + sin(ang) * dist),
                    )
                }
            }
        }

        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(horizontal = 16.dp),
        ) {
            AnimatedStoryWaveform(reducedMotion)
            Spacer(Modifier.height(18.dp))
            Text(
                text = if (revealed) "YOUR MUSIC AGE IS" else "READING YOUR SOUND TIMELINE...",
                fontFamily = StoryDisplayFont,
                fontWeight = FontWeight.W800,
                fontSize = 13.5.sp,
                letterSpacing = 2.sp,
                color = StorySoftGlow,
            )
            Spacer(Modifier.height(10.dp))
            Text(
                text = cyclingValue.toString(),
                fontFamily = StoryDisplayFont,
                fontWeight = FontWeight.W900,
                fontSize = if (revealed) 96.sp else 72.sp,
                style = TextStyle(brush = Brush.linearGradient(listOf(StoryRed, StoryOrange))),
                modifier = Modifier.graphicsLayer {
                    scaleX = if (revealed) scaleAnim.value else 1f
                    scaleY = if (revealed) scaleAnim.value else 1f
                },
            )
            if (revealed) {
                Spacer(Modifier.height(10.dp))
                ageResult.averageSongAge?.let { avgAge ->
                    Text(
                        text = "Average Song Age: ${String.format(java.util.Locale.US, "%.1f", avgAge)} years",
                        fontFamily = StoryDisplayFont,
                        fontWeight = FontWeight.W600,
                        fontSize = 16.sp,
                        color = Color.White,
                    )
                }
                report.eraPersonality?.let { era ->
                    Spacer(Modifier.height(8.dp))
                    Text(
                        text = era.title,
                        fontFamily = StoryDisplayFont,
                        fontWeight = FontWeight.W800,
                        fontSize = 20.sp,
                        color = StorySoftGlow,
                    )
                }
            }
        }
    }
}

@Composable
private fun SlideAgeComparison(
    report: WrappedReport,
    reducedMotion: Boolean,
) {
    val cmp = report.ageComparison ?: return
    val absDiff = abs(cmp.differenceYears)
    val diffAnim = remember { Animatable(if (reducedMotion) absDiff.toFloat() else 0f) }
    LaunchedEffect(absDiff, reducedMotion) {
        if (!reducedMotion) {
            diffAnim.animateTo(absDiff.toFloat(), tween(900, easing = FastOutSlowInEasing))
        }
    }

    Column(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(
            text = "ACTUAL AGE VS MUSIC AGE",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W800,
            fontSize = 13.sp,
            letterSpacing = 2.sp,
            color = StorySoftGlow,
        )
        Spacer(Modifier.height(22.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = Color.White.copy(alpha = 0.08f),
                modifier = Modifier.weight(1f),
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text("ACTUAL", fontSize = 11.sp, letterSpacing = 1.5.sp, color = StorySoftGlow, fontWeight = FontWeight.W700)
                    Spacer(Modifier.height(6.dp))
                    Text("${cmp.actualAge}", fontSize = 48.sp, fontWeight = FontWeight.W900, color = Color.White, fontFamily = StoryDisplayFont)
                }
            }
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = StoryOrange.copy(alpha = 0.16f),
                border = BorderStroke(1.dp, StoryOrange.copy(alpha = 0.6f)),
                modifier = Modifier.weight(1f),
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text("MUSIC AGE", fontSize = 11.sp, letterSpacing = 1.5.sp, color = StorySoftGlow, fontWeight = FontWeight.W700)
                    Spacer(Modifier.height(6.dp))
                    Text(
                        text = "${cmp.musicAge}",
                        fontSize = 48.sp,
                        fontWeight = FontWeight.W900,
                        fontFamily = StoryDisplayFont,
                        style = TextStyle(brush = Brush.linearGradient(listOf(StoryRed, StoryOrange))),
                    )
                }
            }
        }
        Spacer(Modifier.height(22.dp))
        Text(
            text = "${diffAnim.value.roundToInt()} years apart",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W900,
            fontSize = 26.sp,
            color = Color.White,
        )
        Spacer(Modifier.height(8.dp))
        Text(
            text = cmp.summaryLine,
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W500,
            fontSize = 15.5.sp,
            color = Color.White.copy(alpha = 0.8f),
            textAlign = TextAlign.Center,
        )
    }
}

@Composable
private fun SlideEraPersonality(report: WrappedReport) {
    val era = report.eraPersonality ?: return
    Column(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(
            text = "YOUR LISTENING VIBE",
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W800,
            fontSize = 13.sp,
            letterSpacing = 2.sp,
            color = StorySoftGlow,
        )
        Spacer(Modifier.height(18.dp))
        Text(
            text = era.title,
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W900,
            fontSize = 40.sp,
            lineHeight = 44.sp,
            textAlign = TextAlign.Center,
            style = TextStyle(brush = Brush.linearGradient(listOf(StoryRed, StoryOrange))),
        )
        Spacer(Modifier.height(16.dp))
        Text(
            text = era.message,
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W600,
            fontSize = 19.sp,
            lineHeight = 26.sp,
            color = Color.White.copy(alpha = 0.9f),
            textAlign = TextAlign.Center,
        )
    }
}

@Composable
private fun SlideFinalSummary(
    report: WrappedReport,
    profile: PersonalProfileState,
    onOpenShare: () -> Unit,
    onReplay: () -> Unit,
) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(
            text = if (profile.displayName.isNotBlank()) "${profile.displayName}'s ${report.periodTitle}" else report.periodTitle,
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W900,
            fontSize = 28.sp,
            textAlign = TextAlign.Center,
            style = TextStyle(brush = Brush.linearGradient(listOf(StoryOrange, StoryRed))),
        )
        Spacer(Modifier.height(18.dp))
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = Color.White.copy(alpha = 0.08f),
            border = BorderStroke(1.dp, StoryOrange.copy(alpha = 0.45f)),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(
                modifier = Modifier.padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                SummaryStatRow("Minutes Listened", "${report.totalMinutes} min")
                report.topFiveArtists.firstOrNull()?.let { SummaryStatRow("Top Artist", it.title) }
                report.mostListenedLanguage?.let { SummaryStatRow("Favourite Language", it.language.englishName) }
                report.favouriteDecade?.let { SummaryStatRow("Favourite Era", "${it}s") }
                if (report.musicAge.eligible && report.musicAge.musicAge != null) {
                    SummaryStatRow("Music Age", "${report.musicAge.musicAge}")
                }
            }
        }
        Spacer(Modifier.height(22.dp))
        Button(
            onClick = onOpenShare,
            shape = CircleShape,
            colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent, contentColor = Color.White),
            contentPadding = PaddingValues(),
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
                .clip(CircleShape)
                .background(Brush.horizontalGradient(listOf(StoryRed, StoryOrange))),
        ) {
            Text("Share Wrapped Card", fontFamily = StoryDisplayFont, fontWeight = FontWeight.W800, fontSize = 16.sp)
        }
        Spacer(Modifier.height(10.dp))
        Surface(
            shape = CircleShape,
            color = Color.White.copy(alpha = 0.1f),
            modifier = Modifier.clip(CircleShape).clickable(onClick = onReplay),
        ) {
            Text(
                text = "Replay Story",
                fontFamily = StoryDisplayFont,
                fontWeight = FontWeight.W600,
                fontSize = 14.sp,
                color = Color.White,
                modifier = Modifier.padding(horizontal = 20.dp, vertical = 10.dp),
            )
        }
    }
}

@Composable
private fun SummaryStatRow(label: String, value: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = label,
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W500,
            fontSize = 14.sp,
            color = Color.White.copy(alpha = 0.72f),
        )
        Text(
            text = value,
            fontFamily = StoryDisplayFont,
            fontWeight = FontWeight.W800,
            fontSize = 15.5.sp,
            color = Color.White,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

@Composable
private fun AnimatedStoryWaveform(reducedMotion: Boolean) {
    val infinite = rememberInfiniteTransition(label = "story_wave")
    val phase by infinite.animateFloat(
        initialValue = 0f,
        targetValue = (2f * PI).toFloat(),
        animationSpec = infiniteRepeatable(tween(1400, easing = LinearEasing), RepeatMode.Restart),
        label = "story_wave_phase",
    )
    Row(
        modifier = Modifier.height(48.dp),
        horizontalArrangement = Arrangement.spacedBy(5.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        listOf(12f, 24f, 36f, 46f, 32f, 22f, 12f).forEachIndexed { idx, h ->
            val m = if (reducedMotion) 1f else (0.7f + 0.3f * abs(sin(phase + idx * 0.7f)))
            Box(
                modifier = Modifier
                    .width(5.dp)
                    .height((h * m).dp)
                    .clip(CircleShape)
                    .background(Brush.verticalGradient(listOf(StoryOrange, StoryRed))),
            )
        }
    }
}
