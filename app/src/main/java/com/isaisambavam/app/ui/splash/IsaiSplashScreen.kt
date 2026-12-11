package com.isaisambavam.app.ui.splash

import android.animation.ValueAnimator
import android.content.Context
import android.provider.Settings
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.isaisambavam.app.data.settings.AppSettings
import com.isaisambavam.app.ui.theme.SFProDisplay
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * Tracks whether the animated startup splash has already played in the current process
 * so returning from background or recreating the activity does not replay it.
 */
object SplashSession {
    @Volatile
    var completedThisProcess: Boolean = false
}

private val SplashWhite = Color(0xFFFFFFFF)
private val SplashSoftWhite = Color(0xFFFFF7F2)
private val SplashOrange = Color(0xFFFF6B00)
private val SplashWarmOrange = Color(0xFFFF9500)
private val SplashRed = Color(0xFFFF3B30)
private val SplashDeepRed = Color(0xFFD62828)

private val TitleGradientColors = listOf(
    SplashDeepRed,
    SplashRed,
    SplashOrange,
    SplashWarmOrange,
)

/**
 * Lightweight, non-blocking animated startup branding overlay displaying
 * "ISAI Sambavam" and "Niranjan" over a soft white/orange/red gradient wash.
 * Runs concurrently with initial Home screen composition and data loading.
 */
@Composable
fun IsaiSplashScreen(
    onFinished: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val reduceAnimation by AppSettings.reduceAnimation.collectAsStateWithLifecycle()
    val systemAnimatorsEnabled = remember(context) { areSystemAnimationsEnabled(context) }
    val skipMotion = reduceAnimation || !systemAnimatorsEnabled

    val gradientAlpha = remember { Animatable(if (skipMotion) 1f else 0f) }
    val titleAlpha = remember { Animatable(if (skipMotion) 1f else 0f) }
    val titleScale = remember { Animatable(if (skipMotion) 1f else 0.94f) }
    val authorAlpha = remember { Animatable(if (skipMotion) 1f else 0f) }
    val authorSlide = remember { Animatable(if (skipMotion) 0f else 1f) }
    val containerAlpha = remember { Animatable(1f) }

    val density = LocalDensity.current
    val authorOffsetPx = remember(density) { with(density) { 16.dp.toPx() } }

    val titleBrush = remember {
        Brush.linearGradient(colors = TitleGradientColors)
    }

    LaunchedEffect(skipMotion) {
        if (skipMotion) {
            delay(140L)
            SplashSession.completedThisProcess = true
            onFinished()
            return@LaunchedEffect
        }
        coroutineScope {
            launch {
                gradientAlpha.animateTo(1f, tween(durationMillis = 260, easing = LinearOutSlowInEasing))
            }
            launch {
                delay(90L)
                launch {
                    titleAlpha.animateTo(1f, tween(durationMillis = 280, easing = LinearOutSlowInEasing))
                }
                launch {
                    titleScale.animateTo(1f, tween(durationMillis = 320, easing = FastOutSlowInEasing))
                }
            }
            launch {
                delay(220L)
                launch {
                    authorAlpha.animateTo(1f, tween(durationMillis = 280, easing = LinearOutSlowInEasing))
                }
                launch {
                    authorSlide.animateTo(0f, tween(durationMillis = 300, easing = FastOutSlowInEasing))
                }
            }
        }
        delay(120L)
        containerAlpha.animateTo(0f, tween(durationMillis = 180, easing = LinearOutSlowInEasing))
        SplashSession.completedThisProcess = true
        onFinished()
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .graphicsLayer { alpha = containerAlpha.value }
            .background(SplashWhite)
            .semantics { contentDescription = "ISAI Sambavam by Niranjan" },
        contentAlignment = Alignment.Center,
    ) {
        SplashGradientWash(
            alphaProvider = { gradientAlpha.value },
            modifier = Modifier.fillMaxSize(),
        )

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .systemBarsPadding()
                .padding(horizontal = 28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
        ) {
            Text(
                text = "ISAI Sambavam",
                style = TextStyle(
                    brush = titleBrush,
                    fontFamily = SFProDisplay,
                    fontWeight = FontWeight.W800,
                    fontSize = 38.sp,
                    letterSpacing = (-0.6).sp,
                    textAlign = TextAlign.Center,
                ),
                textAlign = TextAlign.Center,
                modifier = Modifier.graphicsLayer {
                    alpha = titleAlpha.value
                    val s = titleScale.value
                    scaleX = s
                    scaleY = s
                },
            )
            Spacer(modifier = Modifier.height(10.dp))
            Text(
                text = "Niranjan",
                style = TextStyle(
                    color = SplashDeepRed,
                    fontFamily = SFProDisplay,
                    fontWeight = FontWeight.W700,
                    fontSize = 25.sp,
                    letterSpacing = 0.6.sp,
                    textAlign = TextAlign.Center,
                ),
                textAlign = TextAlign.Center,
                modifier = Modifier.graphicsLayer {
                    alpha = authorAlpha.value
                    translationY = authorSlide.value * authorOffsetPx
                },
            )
        }
    }
}

@Composable
private fun SplashGradientWash(
    alphaProvider: () -> Float,
    modifier: Modifier = Modifier,
) {
    // Cached gradient stops so frames do not allocate new color arrays.
    val baseStops = remember {
        listOf(SplashWhite, SplashSoftWhite, Color(0xFFFFEFE6))
    }
    val topWarmStops = remember {
        listOf(
            SplashWarmOrange.copy(alpha = 0.24f),
            SplashOrange.copy(alpha = 0.11f),
            Color.Transparent,
        )
    }
    val bottomRedStops = remember {
        listOf(
            SplashRed.copy(alpha = 0.20f),
            SplashDeepRed.copy(alpha = 0.08f),
            Color.Transparent,
        )
    }
    val centerSoftStops = remember {
        listOf(
            SplashOrange.copy(alpha = 0.09f),
            SplashSoftWhite.copy(alpha = 0.4f),
            Color.Transparent,
        )
    }

    Canvas(
        modifier = modifier.graphicsLayer { alpha = alphaProvider() },
    ) {
        val w = size.width
        val h = size.height
        val maxDim = maxOf(w, h)

        drawRect(
            brush = Brush.verticalGradient(colors = baseStops, startY = 0f, endY = h),
        )
        drawRect(
            brush = Brush.radialGradient(
                colors = topWarmStops,
                center = Offset(w * 0.86f, h * 0.14f),
                radius = maxDim * 0.62f,
            ),
        )
        drawRect(
            brush = Brush.radialGradient(
                colors = bottomRedStops,
                center = Offset(w * 0.14f, h * 0.86f),
                radius = maxDim * 0.64f,
            ),
        )
        drawRect(
            brush = Brush.radialGradient(
                colors = centerSoftStops,
                center = Offset(w * 0.5f, h * 0.48f),
                radius = maxDim * 0.48f,
            ),
        )
    }
}

private fun areSystemAnimationsEnabled(context: Context): Boolean {
    if (!ValueAnimator.areAnimatorsEnabled()) return false
    val scale = runCatching {
        Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
    }.getOrDefault(1f)
    return scale > 0f
}
