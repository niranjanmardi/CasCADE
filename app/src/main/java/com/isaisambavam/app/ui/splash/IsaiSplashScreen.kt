package com.isaisambavam.app.ui.splash

import android.animation.ValueAnimator
import android.content.Context
import android.provider.Settings
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.isaisambavam.app.R
import com.isaisambavam.app.data.settings.AppSettings
import com.isaisambavam.app.data.settings.SplashMode
import kotlinx.coroutines.delay
import kotlin.math.PI
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sin

/**
 * Tracks whether the startup splash has already played in the current process
 * so returning from background or recreating the activity does not replay it.
 */
object SplashSession {
    @Volatile
    var completedThisProcess: Boolean = false
}

// Exact splash palette from the v1.2.1 visual specification.
internal val SplashBaseColor = Color(0xFFFFF8F3)
internal val SplashTopLeftGlow = Color(0xFFFFAD68)
internal val SplashBottomRightGlow = Color(0xFFFF6555)
internal val SplashPrimaryOrange = Color(0xFFFF8A00)
internal val SplashPrimaryRed = Color(0xFFE52325)
internal val SplashMusicColor = Color(0xFFED471E)
internal val SplashSambavamColor = Color(0xFFDF421D)
internal val SplashByNiranjanColor = Color(0xFFAC311C)
internal val SplashWaveformTop = Color(0xFFFF9D00)
internal val SplashWaveformBottom = Color(0xFFF03527)

internal val SplashWaveformHeightsDp = listOf(13, 25, 38, 50, 34, 23, 12)

private val SplashDisplayFont = FontFamily(
    Font(R.font.sf_pro_display_regular, FontWeight.W400),
    Font(R.font.sf_pro_display_medium, FontWeight.W500),
    Font(R.font.sf_pro_display_semibold, FontWeight.W600),
    Font(R.font.sf_pro_display_bold, FontWeight.W700),
    Font(R.font.sf_pro_display_heavy, FontWeight.W900),
)

/**
 * Pure, deterministic 3.2-second timeline curves shared by the UI and unit tests.
 */
internal object SplashTimeline {
    const val TOTAL_DURATION_MS = 3200f
    const val SHORT_DURATION_MS = 950f

    fun carouselAlpha(tMs: Float): Float = when {
        tMs < 0f -> 0f
        tMs < 250f -> easeOutCubic(tMs / 250f)
        tMs < 900f -> 1f
        tMs < 1300f -> 1f - easeInQuad((tMs - 900f) / 400f)
        else -> 0f
    }.coerceIn(0f, 1f)

    fun carouselScale(tMs: Float): Float = when {
        tMs <= 900f -> 1f
        tMs < 1300f -> lerp(1f, 0.74f, easeInCubic((tMs - 900f) / 400f))
        else -> 0.74f
    }

    /** Normalized horizontal distance multiplier accelerating across 0..1300 ms. */
    fun carouselTravel(tMs: Float): Float {
        val clamped = tMs.coerceIn(0f, 1300f)
        return when {
            clamped <= 250f -> 0.16f * easeOutQuad(clamped / 250f)
            clamped <= 900f -> 0.16f + 0.56f * ((clamped - 250f) / 650f).pow(1.22f)
            else -> 0.72f + 0.68f * ((clamped - 900f) / 400f).pow(1.65f)
        }
    }

    /** Lightweight stretch factor simulating motion blur during acceleration (900..1300ms). */
    fun carouselMotionStretch(tMs: Float): Float = when {
        tMs <= 750f || tMs >= 1300f -> 0f
        tMs < 900f -> 0.35f * ((tMs - 750f) / 150f)
        else -> 0.35f + 0.65f * ((tMs - 900f) / 400f)
    }.coerceIn(0f, 1f)

    fun musicAlpha(tMs: Float): Float = when {
        tMs < 1300f || tMs >= 1800f -> 0f
        tMs < 1480f -> easeOutCubic((tMs - 1300f) / 180f)
        tMs <= 1620f -> 1f
        else -> 1f - easeInCubic((tMs - 1620f) / 180f)
    }.coerceIn(0f, 1f)

    /** +1f = below center entry, 0f = locked at center, -1f = above center exit. */
    fun musicTranslationFactor(tMs: Float): Float = when {
        tMs < 1300f -> 1f
        tMs < 1480f -> 1f - easeOutCubic((tMs - 1300f) / 180f)
        tMs <= 1620f -> 0f
        tMs < 1800f -> -0.92f * easeInCubic((tMs - 1620f) / 180f)
        else -> -0.92f
    }

    fun logoAlpha(tMs: Float): Float = when {
        tMs < 1800f -> 0f
        tMs < 2040f -> easeOutCubic((tMs - 1800f) / 240f)
        else -> 1f
    }.coerceIn(0f, 1f)

    /** Controlled cinematic pop: 0.45 -> 1.09 overshoot -> settle smoothly to 1.0. */
    fun logoScale(tMs: Float): Float = when {
        tMs < 1800f -> 0.45f
        tMs < 2070f -> lerp(0.45f, 1.09f, easeOutCubic((tMs - 1800f) / 270f))
        tMs < 2300f -> lerp(1.09f, 1.0f, easeInOutCubic((tMs - 2070f) / 230f))
        else -> 1.0f
    }

    fun byNiranjanAlpha(tMs: Float): Float = when {
        tMs < 2300f -> 0f
        tMs < 2800f -> easeOutCubic((tMs - 2300f) / 500f)
        else -> 1f
    }.coerceIn(0f, 1f)

    /** +1f -> 0f smooth 12.dp upward glide during 2300..2800 ms. */
    fun byNiranjanTranslationFactor(tMs: Float): Float = when {
        tMs < 2300f -> 1f
        tMs < 2800f -> 1f - easeOutCubic((tMs - 2300f) / 500f)
        else -> 0f
    }

    /** Rhythmic vertical scaling on waveform bars during 1800..2800 ms, resting smoothly at 1f. */
    fun waveformBarScaleY(tMs: Float, barIndex: Int): Float {
        if (tMs < 1800f || tMs >= 2800f) return 1f
        val active = ((tMs - 1800f) / 1000f).coerceIn(0f, 1f)
        val envelope = sin(active * PI).toFloat()
        val phase = active * 2.4f * PI.toFloat() + barIndex * 0.75f
        return 1f + 0.16f * envelope * sin(phase)
    }

    /** Crossfade into Home during the tail of 2800..3200 ms. */
    fun overlayAlpha(tMs: Float): Float = when {
        tMs <= 2920f -> 1f
        tMs < 3200f -> 1f - easeInOutCubic((tMs - 2920f) / 280f)
        else -> 0f
    }.coerceIn(0f, 1f)

    private fun easeOutCubic(x: Float): Float {
        val t = x.coerceIn(0f, 1f)
        return 1f - (1f - t).pow(3)
    }

    private fun easeInCubic(x: Float): Float = x.coerceIn(0f, 1f).pow(3)

    private fun easeInOutCubic(x: Float): Float {
        val t = x.coerceIn(0f, 1f)
        return if (t < 0.5f) 4f * t * t * t else 1f - (-2f * t + 2f).pow(3) / 2f
    }

    private fun easeOutQuad(x: Float): Float {
        val t = x.coerceIn(0f, 1f)
        return 1f - (1f - t) * (1f - t)
    }

    private fun easeInQuad(x: Float): Float = x.coerceIn(0f, 1f).pow(2)

    private fun lerp(start: Float, stop: Float, fraction: Float): Float =
        start + (stop - start) * fraction
}

/**
 * Full-screen cinematic music carousel + kinetic typography splash screen.
 * Runs concurrently above the initializing Home screen and removes itself on completion.
 */
@Composable
fun IsaiSplashScreen(
    mode: SplashMode = SplashMode.CINEMATIC,
    onFinished: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()
    val systemAnimatorsEnabled = remember(context) { areSystemAnimationsEnabled(context) }
    val reducedMotion = reduceAnimation || !systemAnimatorsEnabled

    val timelineMs = remember { Animatable(if (reducedMotion) 2850f else 0f) }

    val density = LocalDensity.current
    val musicOffsetPx = remember(density) { with(density) { 28.dp.toPx() } }
    val byNiranjanOffsetPx = remember(density) { with(density) { 12.dp.toPx() } }

    // Pre-bake offline abstract cover art once for Phase 1 so scrolling is single-blit per card.
    val rowOneBitmaps = remember {
        SplashArtworkCatalog.rowOne.map { SplashArtworkCatalog.renderCoverBitmap(it) }
    }
    val rowTwoBitmaps = remember {
        SplashArtworkCatalog.rowTwo.map { SplashArtworkCatalog.renderCoverBitmap(it) }
    }
    val rowThreeBitmaps = remember {
        SplashArtworkCatalog.rowThree.map { SplashArtworkCatalog.renderCoverBitmap(it) }
    }

    val isaiBrush = remember {
        Brush.linearGradient(
            colors = listOf(SplashPrimaryRed, SplashPrimaryOrange),
        )
    }
    val waveformBrush = remember {
        Brush.verticalGradient(
            colors = listOf(SplashWaveformTop, SplashWaveformBottom),
        )
    }

    LaunchedEffect(mode, reducedMotion) {
        if (mode == SplashMode.OFF) {
            SplashSession.completedThisProcess = true
            onFinished()
            return@LaunchedEffect
        }
        if (reducedMotion) {
            timelineMs.snapTo(2850f)
            delay(280L)
            timelineMs.animateTo(
                targetValue = SplashTimeline.TOTAL_DURATION_MS,
                animationSpec = tween(durationMillis = 160, easing = LinearEasing),
            )
            SplashSession.completedThisProcess = true
            onFinished()
            return@LaunchedEffect
        }
        if (mode == SplashMode.SHORT) {
            timelineMs.snapTo(1800f)
            timelineMs.animateTo(
                targetValue = SplashTimeline.TOTAL_DURATION_MS,
                animationSpec = tween(
                    durationMillis = SplashTimeline.SHORT_DURATION_MS.roundToInt(),
                    easing = LinearEasing,
                ),
            )
            SplashSession.completedThisProcess = true
            onFinished()
            return@LaunchedEffect
        }
        timelineMs.snapTo(0f)
        timelineMs.animateTo(
            targetValue = SplashTimeline.TOTAL_DURATION_MS,
            animationSpec = tween(
                durationMillis = SplashTimeline.TOTAL_DURATION_MS.roundToInt(),
                easing = LinearEasing,
            ),
        )
        SplashSession.completedThisProcess = true
        onFinished()
    }

    BoxWithConstraints(
        modifier = modifier
            .fillMaxSize()
            .graphicsLayer { alpha = SplashTimeline.overlayAlpha(timelineMs.value) }
            .background(SplashBaseColor)
            .semantics { contentDescription = "ISAI Sambavam by Niranjan" },
        contentAlignment = Alignment.Center,
    ) {
        val cardSize = (maxWidth * 0.27f).coerceIn(88.dp, 122.dp)
        val screenWidthPx = with(density) { maxWidth.toPx() }
        val cardSizePx = with(density) { cardSize.toPx() }
        val cardGap = 12.dp
        val cardGapPx = with(density) { cardGap.toPx() }
        val isaiFontSize = if (maxWidth < 360.dp) 64.sp else 78.sp

        SplashRadialGlowBackground(
            timeProvider = { timelineMs.value },
            modifier = Modifier.fillMaxSize(),
        )

        if (mode == SplashMode.CINEMATIC && !reducedMotion) {
            SplashArtworkCarousel(
                rowOne = rowOneBitmaps,
                rowTwo = rowTwoBitmaps,
                rowThree = rowThreeBitmaps,
                cardSize = cardSize,
                cardGap = cardGap,
                cardStepPx = cardSizePx + cardGapPx,
                screenWidthPx = screenWidthPx,
                timeProvider = { timelineMs.value },
                modifier = Modifier
                    .fillMaxSize()
                    .clipToBounds(),
            )

            // Phase 2: Kinetic "MUSIC." typography (1300-1800 ms)
            Text(
                text = "MUSIC.",
                style = TextStyle(
                    color = SplashMusicColor,
                    fontFamily = SplashDisplayFont,
                    fontWeight = FontWeight.W900,
                    fontSize = 60.sp,
                    letterSpacing = (-2.2).sp,
                    textAlign = TextAlign.Center,
                ),
                textAlign = TextAlign.Center,
                modifier = Modifier
                    .padding(horizontal = 24.dp)
                    .graphicsLayer {
                        val t = timelineMs.value
                        alpha = SplashTimeline.musicAlpha(t)
                        translationY = SplashTimeline.musicTranslationFactor(t) * musicOffsetPx
                    },
            )
        }

        // Phases 3, 4 & 5: Waveform + ISAI SAMBAVAM Pop + by Niranjan reveal
        val byNiranjanText = remember {
            buildAnnotatedString {
                withStyle(SpanStyle(fontWeight = FontWeight.W500)) {
                    append("by ")
                }
                withStyle(SpanStyle(fontWeight = FontWeight.W700)) {
                    append("Niranjan")
                }
            }
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .systemBarsPadding()
                .padding(horizontal = 20.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.graphicsLayer {
                    val t = timelineMs.value
                    alpha = SplashTimeline.logoAlpha(t)
                    val s = SplashTimeline.logoScale(t)
                    scaleX = s
                    scaleY = s
                },
            ) {
                SplashWaveformIcon(
                    brush = waveformBrush,
                    timeProvider = { timelineMs.value },
                )
                Spacer(modifier = Modifier.height(18.dp))
                Text(
                    text = "ISAI",
                    style = TextStyle(
                        brush = isaiBrush,
                        fontFamily = SplashDisplayFont,
                        fontWeight = FontWeight.W900,
                        fontSize = isaiFontSize,
                        letterSpacing = 7.sp,
                        textAlign = TextAlign.Center,
                    ),
                    maxLines = 1,
                    textAlign = TextAlign.Center,
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = "SAMBAVAM",
                    style = TextStyle(
                        color = SplashSambavamColor,
                        fontFamily = SplashDisplayFont,
                        fontWeight = FontWeight.W900,
                        fontSize = 34.sp,
                        letterSpacing = 1.sp,
                        textAlign = TextAlign.Center,
                    ),
                    maxLines = 1,
                    textAlign = TextAlign.Center,
                )
            }

            Spacer(modifier = Modifier.height(22.dp))

            Text(
                text = byNiranjanText,
                style = TextStyle(
                    color = SplashByNiranjanColor,
                    fontFamily = SplashDisplayFont,
                    fontSize = 25.sp,
                    letterSpacing = 2.sp,
                    textAlign = TextAlign.Center,
                ),
                maxLines = 1,
                textAlign = TextAlign.Center,
                modifier = Modifier.graphicsLayer {
                    val t = timelineMs.value
                    alpha = SplashTimeline.byNiranjanAlpha(t)
                    translationY = SplashTimeline.byNiranjanTranslationFactor(t) * byNiranjanOffsetPx
                },
            )
        }
    }
}

@Composable
private fun SplashRadialGlowBackground(
    timeProvider: () -> Float,
    modifier: Modifier = Modifier,
) {
    val topLeftGlowStops = remember {
        listOf(
            SplashTopLeftGlow.copy(alpha = 0.56f),
            SplashPrimaryOrange.copy(alpha = 0.22f),
            SplashBaseColor.copy(alpha = 0.0f),
        )
    }
    val bottomRightGlowStops = remember {
        listOf(
            SplashBottomRightGlow.copy(alpha = 0.50f),
            SplashPrimaryRed.copy(alpha = 0.20f),
            SplashBaseColor.copy(alpha = 0.0f),
        )
    }
    val centerSoftWashStops = remember {
        listOf(
            SplashBaseColor.copy(alpha = 0.85f),
            SplashBaseColor.copy(alpha = 0.35f),
            Color.Transparent,
        )
    }

    Canvas(
        modifier = modifier.graphicsLayer {
            val enter = (timeProvider() / 250f).coerceIn(0f, 1f)
            alpha = 0.35f + 0.65f * enter
        },
    ) {
        val w = size.width
        val h = size.height
        val maxDim = maxOf(w, h)

        drawRect(color = SplashBaseColor)
        drawRect(
            brush = Brush.radialGradient(
                colors = topLeftGlowStops,
                center = Offset(w * 0.08f, h * 0.08f),
                radius = maxDim * 0.78f,
            ),
        )
        drawRect(
            brush = Brush.radialGradient(
                colors = bottomRightGlowStops,
                center = Offset(w * 0.92f, h * 0.92f),
                radius = maxDim * 0.78f,
            ),
        )
        drawRect(
            brush = Brush.radialGradient(
                colors = centerSoftWashStops,
                center = Offset(w * 0.5f, h * 0.5f),
                radius = maxDim * 0.45f,
            ),
        )
    }
}

@Composable
private fun SplashArtworkCarousel(
    rowOne: List<ImageBitmap>,
    rowTwo: List<ImageBitmap>,
    rowThree: List<ImageBitmap>,
    cardSize: Dp,
    cardGap: Dp,
    cardStepPx: Float,
    screenWidthPx: Float,
    timeProvider: () -> Float,
    modifier: Modifier = Modifier,
) {
    // 3x repeated category list per row ensures cards overflow past both screen edges at all times.
    val rowOneStrip = remember(rowOne) { rowOne + rowOne + rowOne }
    val rowTwoStrip = remember(rowTwo) { rowTwo + rowTwo + rowTwo }
    val rowThreeStrip = remember(rowThree) { rowThree + rowThree + rowThree }
    val totalTravelPx = cardStepPx * 4.4f + screenWidthPx * 0.16f
    val rowSpacing = 14.dp

    Column(
        modifier = modifier,
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        CarouselRow(
            bitmaps = rowOneStrip,
            cardSize = cardSize,
            cardGap = cardGap,
            direction = -1f,
            travelPx = totalTravelPx,
            initialOffsetPx = cardStepPx * 0.9f,
            timeProvider = timeProvider,
        )
        Spacer(modifier = Modifier.height(rowSpacing))
        CarouselRow(
            bitmaps = rowTwoStrip,
            cardSize = cardSize,
            cardGap = cardGap,
            direction = 1f,
            travelPx = totalTravelPx,
            initialOffsetPx = -cardStepPx * 1.1f,
            timeProvider = timeProvider,
        )
        Spacer(modifier = Modifier.height(rowSpacing))
        CarouselRow(
            bitmaps = rowThreeStrip,
            cardSize = cardSize,
            cardGap = cardGap,
            direction = -1f,
            travelPx = totalTravelPx * 1.05f,
            initialOffsetPx = cardStepPx * 0.35f,
            timeProvider = timeProvider,
        )
    }
}

@Composable
private fun CarouselRow(
    bitmaps: List<ImageBitmap>,
    cardSize: Dp,
    cardGap: Dp,
    direction: Float,
    travelPx: Float,
    initialOffsetPx: Float,
    timeProvider: () -> Float,
) {
    val cardShape = remember { RoundedCornerShape(15.dp) }

    // Unbounded horizontal measurement keeps cards wider than the viewport extending off-screen.
    Layout(
        modifier = Modifier
            .fillMaxWidth()
            .graphicsLayer {
                val t = timeProvider()
                val uniform = SplashTimeline.carouselScale(t)
                val stretch = SplashTimeline.carouselMotionStretch(t)
                alpha = SplashTimeline.carouselAlpha(t)
                scaleX = uniform * (1f + stretch * 0.045f)
                scaleY = uniform * (1f - stretch * 0.02f)
                translationX = initialOffsetPx + direction * SplashTimeline.carouselTravel(t) * travelPx
            },
        content = {
            Row(
                horizontalArrangement = Arrangement.spacedBy(cardGap),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                bitmaps.forEach { bitmap ->
                    Image(
                        bitmap = bitmap,
                        contentDescription = null,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .size(cardSize)
                            .graphicsLayer {
                                shadowElevation = 10f
                                shape = cardShape
                                clip = true
                            },
                    )
                }
            }
        },
    ) { measurables, constraints ->
        val placeable = measurables.first().measure(
            Constraints(
                minWidth = 0,
                maxWidth = Constraints.Infinity,
                minHeight = 0,
                maxHeight = constraints.maxHeight,
            ),
        )
        val viewportWidth = constraints.maxWidth
        val startX = (viewportWidth - placeable.width) / 2
        layout(viewportWidth, placeable.height) {
            placeable.placeRelative(startX, 0)
        }
    }
}

@Composable
private fun SplashWaveformIcon(
    brush: Brush,
    timeProvider: () -> Float,
) {
    val barShape = remember { RoundedCornerShape(percent = 50) }
    Row(
        horizontalArrangement = Arrangement.spacedBy(5.dp),
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier.height(54.dp),
    ) {
        SplashWaveformHeightsDp.forEachIndexed { index, heightDp ->
            Box(
                modifier = Modifier
                    .width(5.dp)
                    .height(heightDp.dp)
                    .graphicsLayer {
                        scaleY = SplashTimeline.waveformBarScaleY(timeProvider(), index)
                    }
                    .background(brush = brush, shape = barShape),
            )
        }
    }
}

private fun areSystemAnimationsEnabled(context: Context): Boolean {
    if (!ValueAnimator.areAnimatorsEnabled()) return false
    val scale = runCatching {
        Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
    }.getOrDefault(1f)
    return scale > 0f
}
