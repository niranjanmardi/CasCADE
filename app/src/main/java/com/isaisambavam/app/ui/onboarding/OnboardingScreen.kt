package com.isaisambavam.app.ui.onboarding

import android.animation.ValueAnimator
import android.content.Context
import android.provider.Settings
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.isaisambavam.app.R
import com.isaisambavam.app.data.personal.MusicLanguage
import com.isaisambavam.app.data.personal.PersonalProfileStore
import com.isaisambavam.app.data.personal.RecommendationLanguageMode
import com.isaisambavam.app.ui.icons.SfIcons
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

private val ObBaseSoftWhite = Color(0xFFFFF8F3)
private val ObOrange = Color(0xFFFF8A00)
private val ObRed = Color(0xFFE52325)
private val ObOrangeGlow = Color(0xFFFFAD68)
private val ObRedGlow = Color(0xFFFF6555)
private val ObInkPrimary = Color(0xFF23110B)
private val ObInkSecondary = Color(0xFF6E4B3E)
private val ObWaveformHeights = listOf(14f, 26f, 40f, 52f, 36f, 24f, 13f)

private val ObDisplayFont = FontFamily(
    Font(R.font.sf_pro_display_regular, FontWeight.W400),
    Font(R.font.sf_pro_display_medium, FontWeight.W500),
    Font(R.font.sf_pro_display_semibold, FontWeight.W600),
    Font(R.font.sf_pro_display_bold, FontWeight.W700),
    Font(R.font.sf_pro_display_heavy, FontWeight.W900),
)

private fun isReducedMotion(context: Context): Boolean {
    val animatorScale = runCatching {
        Settings.Global.getFloat(context.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
    }.getOrDefault(1f)
    return animatorScale == 0f || !ValueAnimator.areAnimatorsEnabled()
}

/**
 * Multi-stage cinematic animated onboarding for ISAI Sambavam v1.3.0:
 * 1. Name Reveal
 * 2. Age Reveal (optional)
 * 3. Music Language Selection
 * 4. Personalized Welcome
 */
@Composable
fun OnboardingScreen(
    onFinish: () -> Unit,
    onDismiss: (() -> Unit)? = null,
    onNameChosen: ((String) -> Unit)? = null,
    active: Boolean = true,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val reducedMotion = remember(context) { isReducedMotion(context) }
    val savedProfile by PersonalProfileStore.state.collectAsStateWithLifecycle()

    var stage by rememberSaveable { mutableIntStateOf(savedProfile.draftStage.coerceIn(0, 3)) }
    var nameInput by rememberSaveable {
        mutableStateOf(savedProfile.draftName.ifBlank { savedProfile.displayName })
    }
    var ageInput by rememberSaveable {
        mutableStateOf(savedProfile.draftAgeText.ifBlank { savedProfile.age?.toString().orEmpty() })
    }
    var selectedLanguages by remember {
        mutableStateOf(
            savedProfile.draftLanguages.ifEmpty {
                savedProfile.preferredLanguages.ifEmpty { MusicLanguage.defaultSuggested }
            },
        )
    }
    var allLanguagesMode by rememberSaveable {
        mutableStateOf(savedProfile.recommendationMode == RecommendationLanguageMode.ALL)
    }
    val scope = rememberCoroutineScope()

    LaunchedEffect(stage, nameInput, ageInput, selectedLanguages) {
        PersonalProfileStore.saveOnboardingDraft(
            stage = stage,
            name = nameInput,
            ageText = ageInput,
            languages = selectedLanguages,
        )
    }

    BackHandler(enabled = stage > 0 || onDismiss != null) {
        if (stage > 0) {
            stage -= 1
        } else {
            onDismiss?.invoke()
        }
    }

    val saveAndComplete = {
        val trimmedName = nameInput.trim()
        val parsedAge = ageInput.toIntOrNull()?.takeIf { it in 5..120 }
        val mode = when {
            allLanguagesMode || selectedLanguages.isEmpty() -> RecommendationLanguageMode.ALL
            else -> RecommendationLanguageMode.PREFERRED
        }
        val langs = if (selectedLanguages.isEmpty()) MusicLanguage.defaultSuggested else selectedLanguages
        PersonalProfileStore.completeOnboarding(
            name = trimmedName,
            age = parsedAge,
            languages = langs,
            mode = mode,
        )
        if (trimmedName.isNotEmpty()) {
            onNameChosen?.invoke(trimmedName)
        }
        onFinish()
    }

    val handleSkipAll = {
        if (onDismiss != null) {
            onDismiss()
        } else {
            PersonalProfileStore.skipOnboarding()
            onFinish()
        }
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(ObBaseSoftWhite),
    ) {
        OnboardingRadialBackdrop(stage = stage, reducedMotion = reducedMotion)

        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .imePadding(),
        ) {
            // Top navigation & 4-stage cinematic progress bar
            OnboardingTopChrome(
                stage = stage,
                canGoBack = stage > 0 || onDismiss != null,
                onBack = {
                    if (stage > 0) stage -= 1 else onDismiss?.invoke()
                },
                onSkip = handleSkipAll,
            )

            Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
                AnimatedContent(
                    targetState = stage,
                    transitionSpec = {
                        val forward = targetState >= initialState
                        val enterAnim = if (reducedMotion) {
                            fadeIn(tween(0))
                        } else {
                            fadeIn(tween(420, easing = FastOutSlowInEasing)) +
                                slideInVertically(
                                    spring(
                                        dampingRatio = Spring.DampingRatioLowBouncy,
                                        stiffness = Spring.StiffnessMediumLow,
                                    ),
                                ) { fullHeight -> if (forward) fullHeight / 7 else -fullHeight / 7 }
                        }
                        val exitAnim = if (reducedMotion) {
                            fadeOut(tween(0))
                        } else {
                            fadeOut(tween(260)) +
                                scaleOut(tween(260), targetScale = 0.94f) +
                                slideOutVertically(tween(260)) { fullHeight ->
                                    if (forward) -fullHeight / 10 else fullHeight / 10
                                }
                        }
                        enterAnim togetherWith exitAnim
                    },
                    label = "onboarding_stage",
                ) { currentStage ->
                    when (currentStage) {
                        0 -> StageOneNameReveal(
                            name = nameInput,
                            active = active,
                            reducedMotion = reducedMotion,
                            onNameChange = { nameInput = it.take(40) },
                            onContinue = {
                                scope.launch {
                                    stage = 1
                                }
                            },
                        )

                        1 -> StageTwoAgeReveal(
                            displayName = nameInput.trim(),
                            ageText = ageInput,
                            reducedMotion = reducedMotion,
                            onAgeChange = { raw ->
                                ageInput = raw.filter(Char::isDigit).take(3)
                            },
                            onContinue = { stage = 2 },
                            onSkipAge = {
                                ageInput = ""
                                PersonalProfileStore.removeAge()
                                stage = 2
                            },
                        )

                        2 -> StageThreeLanguageSelection(
                            selectedLanguages = selectedLanguages,
                            allLanguagesMode = allLanguagesMode,
                            reducedMotion = reducedMotion,
                            onToggleLanguage = { lang ->
                                allLanguagesMode = false
                                selectedLanguages = if (lang in selectedLanguages) {
                                    selectedLanguages - lang
                                } else {
                                    selectedLanguages + lang
                                }
                            },
                            onToggleAllLanguages = {
                                allLanguagesMode = !allLanguagesMode
                            },
                            onContinue = { stage = 3 },
                        )

                        else -> StageFourWelcome(
                            displayName = nameInput.trim(),
                            reducedMotion = reducedMotion,
                            onFinish = saveAndComplete,
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun OnboardingTopChrome(
    stage: Int,
    canGoBack: Boolean,
    onBack: () -> Unit,
    onSkip: () -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(modifier = Modifier.width(64.dp), contentAlignment = Alignment.CenterStart) {
            if (canGoBack) {
                IconButton(onClick = onBack) {
                    Icon(
                        imageVector = SfIcons.ArrowBack,
                        contentDescription = "Back",
                        tint = ObInkPrimary,
                    )
                }
            }
        }

        // 4-stage animated pill progress indicator
        Row(
            modifier = Modifier.weight(1f),
            horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            repeat(4) { index ->
                val active = index <= stage
                val fraction by animateFloatAsState(
                    targetValue = if (index == stage) 1f else if (active) 0.72f else 0.42f,
                    animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
                    label = "stage_pill_$index",
                )
                val barColor by animateColorAsState(
                    targetValue = when {
                        index < stage -> ObRed
                        index == stage -> ObOrange
                        else -> Color(0xFFE7D3C7)
                    },
                    label = "stage_color_$index",
                )
                Box(
                    modifier = Modifier
                        .height(5.dp)
                        .width((24 + 18 * fraction).dp)
                        .clip(CircleShape)
                        .background(barColor),
                )
            }
        }

        Box(modifier = Modifier.width(64.dp), contentAlignment = Alignment.CenterEnd) {
            if (stage < 3) {
                TextButton(onClick = onSkip, contentPadding = PaddingValues(horizontal = 8.dp)) {
                    Text(
                        text = "Skip",
                        color = ObInkSecondary,
                        fontFamily = ObDisplayFont,
                        fontWeight = FontWeight.W600,
                        fontSize = 14.sp,
                    )
                }
            }
        }
    }
}

@Composable
private fun OnboardingRadialBackdrop(
    stage: Int,
    reducedMotion: Boolean,
) {
    val shift by animateFloatAsState(
        targetValue = stage * 0.12f,
        animationSpec = if (reducedMotion) tween(0) else tween(700, easing = FastOutSlowInEasing),
        label = "backdrop_shift",
    )
    Canvas(modifier = Modifier.fillMaxSize()) {
        val w = size.width
        val h = size.height
        val radius = maxOf(w, h) * 0.85f
        val topLeftCenter = Offset(w * (0.08f + shift * 0.5f), h * 0.08f)
        val bottomRightCenter = Offset(w * (0.94f - shift * 0.4f), h * 0.92f)
        drawRect(ObBaseSoftWhite)
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(ObOrangeGlow.copy(alpha = 0.56f), ObOrange.copy(alpha = 0.16f), Color.Transparent),
                center = topLeftCenter,
                radius = radius,
            ),
            center = topLeftCenter,
            radius = radius,
        )
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(ObRedGlow.copy(alpha = 0.48f), ObRed.copy(alpha = 0.13f), Color.Transparent),
                center = bottomRightCenter,
                radius = radius,
            ),
            center = bottomRightCenter,
            radius = radius,
        )
    }
}

@Composable
private fun StageOneNameReveal(
    name: String,
    active: Boolean,
    reducedMotion: Boolean,
    onNameChange: (String) -> Unit,
    onContinue: () -> Unit,
) {
    val headlineScale = remember { Animatable(if (reducedMotion) 1f else 0.78f) }
    val headlineAlpha = remember { Animatable(if (reducedMotion) 1f else 0f) }
    val artworkDrift = remember { Animatable(if (reducedMotion) 1f else 0f) }
    val inputRise = remember { Animatable(if (reducedMotion) 1f else 0f) }
    var continuing by remember { mutableStateOf(false) }
    val nameZoomOut by animateFloatAsState(
        targetValue = if (continuing && !reducedMotion) 1.08f else 1f,
        animationSpec = tween(260),
        label = "name_exit_zoom",
    )
    val coroutineScope = rememberCoroutineScope()

    LaunchedEffect(active, reducedMotion) {
        if (!active) return@LaunchedEffect
        if (!reducedMotion) {
            launch {
                artworkDrift.animateTo(1f, tween(900, easing = FastOutSlowInEasing))
            }
            delay(80)
            launch {
                headlineAlpha.animateTo(1f, tween(420))
            }
            launch {
                headlineScale.animateTo(
                    1f,
                    spring(dampingRatio = Spring.DampingRatioMediumBouncy, stiffness = Spring.StiffnessMediumLow),
                )
            }
            delay(180)
            inputRise.animateTo(1f, tween(420, easing = FastOutSlowInEasing))
        }
    }

    val scrollState = rememberScrollState()
    Box(modifier = Modifier.fillMaxSize()) {
        // Subtle floating abstract artwork & vinyl illustration drifting into background
        Canvas(
            modifier = Modifier
                .fillMaxSize()
                .graphicsLayer {
                    alpha = 0.24f - 0.10f * artworkDrift.value
                },
        ) {
            val w = size.width
            val h = size.height
            val dx = (1f - artworkDrift.value) * w * 0.24f
            // Vinyl record silhouette top-right
            val vinylCenter = Offset(w * 0.84f + dx * 0.4f, h * 0.18f)
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(ObRed.copy(alpha = 0.28f), ObOrange.copy(alpha = 0.10f), Color.Transparent),
                    center = vinylCenter,
                    radius = w * 0.34f,
                ),
                center = vinylCenter,
                radius = w * 0.34f,
            )
            drawCircle(
                color = ObOrange.copy(alpha = 0.22f),
                radius = w * 0.20f,
                center = vinylCenter,
                style = Stroke(width = 3.dp.toPx()),
            )
            // Abstract album art tile top-left
            drawRoundRect(
                brush = Brush.linearGradient(listOf(ObOrange.copy(alpha = 0.35f), ObRed.copy(alpha = 0.28f))),
                topLeft = Offset(w * 0.06f - dx, h * 0.12f),
                size = Size(92.dp.toPx(), 92.dp.toPx()),
                cornerRadius = CornerRadius(18.dp.toPx()),
            )
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(scrollState)
                .padding(horizontal = 24.dp, vertical = 16.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .graphicsLayer {
                        scaleX = headlineScale.value * nameZoomOut
                        scaleY = headlineScale.value * nameZoomOut
                        alpha = headlineAlpha.value
                    },
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(
                    text = "HEY,\nMUSIC LOVER!",
                    fontFamily = ObDisplayFont,
                    fontWeight = FontWeight.W900,
                    fontSize = 40.sp,
                    lineHeight = 44.sp,
                    letterSpacing = (-0.5).sp,
                    textAlign = TextAlign.Center,
                    style = TextStyle(
                        brush = Brush.linearGradient(listOf(ObRed, ObOrange)),
                    ),
                )
                Spacer(Modifier.height(12.dp))
                Text(
                    text = "Every great playlist starts somewhere.",
                    fontFamily = ObDisplayFont,
                    fontWeight = FontWeight.W500,
                    fontSize = 17.sp,
                    color = ObInkSecondary,
                    textAlign = TextAlign.Center,
                )
            }

            Spacer(Modifier.height(32.dp))

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .graphicsLayer {
                        alpha = inputRise.value
                        translationY = (1f - inputRise.value) * 44f
                    },
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(
                    text = "What should we call you?",
                    fontFamily = ObDisplayFont,
                    fontWeight = FontWeight.W700,
                    fontSize = 20.sp,
                    color = ObInkPrimary,
                    textAlign = TextAlign.Center,
                )
                Spacer(Modifier.height(16.dp))

                OutlinedTextField(
                    value = name,
                    onValueChange = onNameChange,
                    singleLine = true,
                    placeholder = {
                        Text(
                            text = "Enter your name or nickname",
                            fontFamily = ObDisplayFont,
                            color = ObInkSecondary.copy(alpha = 0.6f),
                        )
                    },
                    textStyle = TextStyle(
                        fontFamily = ObDisplayFont,
                        fontWeight = FontWeight.W700,
                        fontSize = 19.sp,
                        color = ObInkPrimary,
                        textAlign = TextAlign.Center,
                    ),
                    shape = RoundedCornerShape(22.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = ObOrange,
                        unfocusedBorderColor = ObOrange.copy(alpha = 0.35f),
                        focusedContainerColor = Color.White.copy(alpha = 0.92f),
                        unfocusedContainerColor = Color.White.copy(alpha = 0.84f),
                        cursorColor = ObRed,
                    ),
                    keyboardOptions = KeyboardOptions(
                        capitalization = KeyboardCapitalization.Words,
                        imeAction = ImeAction.Next,
                    ),
                    keyboardActions = KeyboardActions(
                        onNext = {
                            if (name.trim().isNotEmpty() && !continuing) {
                                continuing = true
                                coroutineScope.launch {
                                    if (!reducedMotion) delay(160)
                                    onContinue()
                                }
                            }
                        },
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )

                Spacer(Modifier.height(22.dp))

                GradientPrimaryButton(
                    text = "Continue",
                    enabled = name.trim().isNotEmpty(),
                    onClick = {
                        if (!continuing) {
                            continuing = true
                            coroutineScope.launch {
                                if (!reducedMotion) delay(160)
                                onContinue()
                            }
                        }
                    },
                )
            }
        }
    }
}

@Composable
private fun StageTwoAgeReveal(
    displayName: String,
    ageText: String,
    reducedMotion: Boolean,
    onAgeChange: (String) -> Unit,
    onContinue: () -> Unit,
    onSkipAge: () -> Unit,
) {
    val wheelProgress = remember { Animatable(if (reducedMotion) 1f else 0f) }
    val titleAlpha = remember { Animatable(if (reducedMotion) 1f else 0f) }

    LaunchedEffect(reducedMotion) {
        if (!reducedMotion) {
            launch {
                wheelProgress.animateTo(1f, tween(820, easing = FastOutSlowInEasing))
            }
            delay(140)
            titleAlpha.animateTo(1f, tween(450))
        }
    }

    val scrollState = rememberScrollState()
    val parsedAge = ageText.toIntOrNull()?.takeIf { it in 5..120 }

    Box(modifier = Modifier.fillMaxSize()) {
        // Opening vertical scrolling number wheel fading cleanly into background
        if (!reducedMotion && wheelProgress.value < 0.99f) {
            val density = LocalDensity.current
            val travelPx = with(density) { 180.dp.toPx() }
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .graphicsLayer {
                        alpha = (1f - wheelProgress.value) * 0.28f
                        translationY = -wheelProgress.value * travelPx
                    },
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.SpaceEvenly,
            ) {
                listOf("1998", "2004", "2010", "2018", "2024", "2026").forEach { yr ->
                    Text(
                        text = yr,
                        fontFamily = ObDisplayFont,
                        fontWeight = FontWeight.W900,
                        fontSize = 48.sp,
                        color = ObRed.copy(alpha = 0.5f),
                    )
                }
            }
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(scrollState)
                .padding(horizontal = 24.dp, vertical = 16.dp)
                .graphicsLayer { alpha = titleAlpha.value },
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
        ) {
            Text(
                text = "AGE IS JUST\nA NUMBER.",
                fontFamily = ObDisplayFont,
                fontWeight = FontWeight.W900,
                fontSize = 38.sp,
                lineHeight = 42.sp,
                textAlign = TextAlign.Center,
                style = TextStyle(brush = Brush.linearGradient(listOf(ObRed, ObOrange))),
            )
            Spacer(Modifier.height(10.dp))
            Text(
                text = "But your playlist might disagree.",
                fontFamily = ObDisplayFont,
                fontWeight = FontWeight.W500,
                fontSize = 17.sp,
                color = ObInkSecondary,
                textAlign = TextAlign.Center,
            )

            Spacer(Modifier.height(26.dp))

            Text(
                text = if (displayName.isNotEmpty()) {
                    "How old are you, $displayName?"
                } else {
                    "How old are you?"
                },
                fontFamily = ObDisplayFont,
                fontWeight = FontWeight.W700,
                fontSize = 20.sp,
                color = ObInkPrimary,
                textAlign = TextAlign.Center,
            )

            Spacer(Modifier.height(14.dp))

            // Controlled number transition readout when age is entered
            AnimatedContent(
                targetState = parsedAge,
                transitionSpec = {
                    if (reducedMotion) {
                        fadeIn(tween(0)) togetherWith fadeOut(tween(0))
                    } else {
                        (fadeIn(tween(180)) + slideInVertically { it / 2 }) togetherWith
                            (fadeOut(tween(140)) + slideOutVertically { -it / 2 })
                    }
                },
                label = "age_number_transition",
            ) { ageValue ->
                Text(
                    text = ageValue?.toString() ?: "—",
                    fontFamily = ObDisplayFont,
                    fontWeight = FontWeight.W900,
                    fontSize = 46.sp,
                    style = TextStyle(brush = Brush.linearGradient(listOf(ObRed, ObOrange))),
                )
            }

            Spacer(Modifier.height(10.dp))

            OutlinedTextField(
                value = ageText,
                onValueChange = onAgeChange,
                singleLine = true,
                placeholder = {
                    Text(
                        text = "Optional age (e.g. 18)",
                        fontFamily = ObDisplayFont,
                        color = ObInkSecondary.copy(alpha = 0.6f),
                    )
                },
                textStyle = TextStyle(
                    fontFamily = ObDisplayFont,
                    fontWeight = FontWeight.W700,
                    fontSize = 18.sp,
                    color = ObInkPrimary,
                    textAlign = TextAlign.Center,
                ),
                shape = RoundedCornerShape(22.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = ObOrange,
                    unfocusedBorderColor = ObOrange.copy(alpha = 0.35f),
                    focusedContainerColor = Color.White.copy(alpha = 0.92f),
                    unfocusedContainerColor = Color.White.copy(alpha = 0.84f),
                    cursorColor = ObRed,
                ),
                keyboardOptions = KeyboardOptions(
                    keyboardType = KeyboardType.Number,
                    imeAction = ImeAction.Done,
                ),
                keyboardActions = KeyboardActions(onDone = { onContinue() }),
                modifier = Modifier.fillMaxWidth(0.72f),
            )

            Spacer(Modifier.height(12.dp))

            // Quick age adjustment pills for quick touch selection
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                listOf(18, 22, 26, 32).forEach { preset ->
                    val selected = parsedAge == preset
                    Surface(
                        shape = CircleShape,
                        color = if (selected) ObOrange.copy(alpha = 0.16f) else Color.White.copy(alpha = 0.72f),
                        border = BorderStroke(1.dp, if (selected) ObOrange else Color(0xFFE5CEC1)),
                        modifier = Modifier
                            .clip(CircleShape)
                            .clickable { onAgeChange(preset.toString()) },
                    ) {
                        Text(
                            text = preset.toString(),
                            fontFamily = ObDisplayFont,
                            fontWeight = FontWeight.W600,
                            fontSize = 13.sp,
                            color = if (selected) ObRed else ObInkSecondary,
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                        )
                    }
                }
            }

            Spacer(Modifier.height(16.dp))
            Text(
                text = "Optional: used strictly on this device for your ISAI Wrapped Music Age comparison.",
                fontFamily = ObDisplayFont,
                fontSize = 13.sp,
                lineHeight = 18.sp,
                color = ObInkSecondary,
                textAlign = TextAlign.Center,
                modifier = Modifier.padding(horizontal = 12.dp),
            )

            Spacer(Modifier.height(22.dp))
            GradientPrimaryButton(
                text = "Continue",
                enabled = ageText.isBlank() || parsedAge != null,
                onClick = onContinue,
            )
            Spacer(Modifier.height(8.dp))
            TextButton(onClick = onSkipAge) {
                Text(
                    text = "Skip for now",
                    fontFamily = ObDisplayFont,
                    fontWeight = FontWeight.W600,
                    fontSize = 15.sp,
                    color = ObInkSecondary,
                )
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun StageThreeLanguageSelection(
    selectedLanguages: Set<MusicLanguage>,
    allLanguagesMode: Boolean,
    reducedMotion: Boolean,
    onToggleLanguage: (MusicLanguage) -> Unit,
    onToggleAllLanguages: () -> Unit,
    onContinue: () -> Unit,
) {
    val tickerProgress = remember { Animatable(if (reducedMotion) 1f else 0f) }
    val cardsReveal = remember { Animatable(if (reducedMotion) 1f else 0f) }

    LaunchedEffect(reducedMotion) {
        if (!reducedMotion) {
            launch {
                tickerProgress.animateTo(1f, tween(850, easing = LinearEasing))
            }
            delay(180)
            cardsReveal.animateTo(1f, tween(520, easing = FastOutSlowInEasing))
        }
    }

    val scrollState = rememberScrollState()

    Box(modifier = Modifier.fillMaxSize()) {
        // Opening multi-row native language ticker inspired by splash carousel
        if (!reducedMotion && tickerProgress.value < 0.99f) {
            val tickerAlpha = (1f - tickerProgress.value) * 0.24f
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .graphicsLayer { alpha = tickerAlpha },
                verticalArrangement = Arrangement.SpaceEvenly,
            ) {
                listOf(
                    "தமிழ்  •  English  •  हिन्दी  •  தமிழ்",
                    "മലയാളം  •  తెలుగు  •  ಕನ್ನಡ  •  മലയാളം",
                    "ਪੰਜਾਬੀ  •  বাংলা  •  मराठी  •  MUSIC",
                ).forEachIndexed { idx, line ->
                    val dir = if (idx % 2 == 0) -1f else 1f
                    Text(
                        text = line,
                        fontFamily = ObDisplayFont,
                        fontWeight = FontWeight.W900,
                        fontSize = 30.sp,
                        maxLines = 1,
                        softWrap = false,
                        overflow = TextOverflow.Visible,
                        color = if (idx % 2 == 0) ObOrange else ObRed,
                        modifier = Modifier.graphicsLayer {
                            translationX = dir * tickerProgress.value * 240f
                        },
                    )
                }
            }
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(scrollState)
                .padding(horizontal = 20.dp, vertical = 10.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = "YOUR MUSIC.\nYOUR LANGUAGE.",
                fontFamily = ObDisplayFont,
                fontWeight = FontWeight.W900,
                fontSize = 34.sp,
                lineHeight = 38.sp,
                textAlign = TextAlign.Center,
                style = TextStyle(brush = Brush.linearGradient(listOf(ObRed, ObOrange))),
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = "Let's find your favourite sounds.",
                fontFamily = ObDisplayFont,
                fontWeight = FontWeight.W500,
                fontSize = 16.sp,
                color = ObInkSecondary,
                textAlign = TextAlign.Center,
            )
            Spacer(Modifier.height(14.dp))

            // All Languages quick mode pill
            Surface(
                shape = CircleShape,
                color = if (allLanguagesMode) ObOrange.copy(alpha = 0.16f) else Color.White.copy(alpha = 0.78f),
                border = BorderStroke(
                    1.5.dp,
                    if (allLanguagesMode) Brush.linearGradient(listOf(ObRed, ObOrange))
                    else Brush.linearGradient(listOf(Color(0xFFE5CEC1), Color(0xFFE5CEC1))),
                ),
                modifier = Modifier
                    .clip(CircleShape)
                    .clickable(onClick = onToggleAllLanguages),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 18.dp, vertical = 9.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Text(
                        text = "All Languages (Original Mix)",
                        fontFamily = ObDisplayFont,
                        fontWeight = FontWeight.W700,
                        fontSize = 13.5.sp,
                        color = if (allLanguagesMode) ObRed else ObInkPrimary,
                    )
                    if (allLanguagesMode) {
                        Icon(
                            imageVector = SfIcons.Check,
                            contentDescription = null,
                            tint = ObRed,
                            modifier = Modifier.size(16.dp),
                        )
                    }
                }
            }

            Spacer(Modifier.height(14.dp))

            FlowRow(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally),
                verticalArrangement = Arrangement.spacedBy(10.dp),
                maxItemsInEachRow = 2,
            ) {
                MusicLanguage.entries.forEachIndexed { idx, lang ->
                    val stagger = ((cardsReveal.value * 1.4f) - idx * 0.05f).coerceIn(0f, 1f)
                    val isSelected = !allLanguagesMode && lang in selectedLanguages
                    LanguageSelectCard(
                        language = lang,
                        selected = isSelected,
                        modifier = Modifier
                            .fillMaxWidth(0.47f)
                            .graphicsLayer {
                                alpha = if (reducedMotion) 1f else stagger
                                translationY = if (reducedMotion) 0f else (1f - stagger) * 28f
                                val s = if (reducedMotion) 1f else (0.94f + 0.06f * stagger)
                                scaleX = s
                                scaleY = s
                            },
                        onClick = { onToggleLanguage(lang) },
                    )
                }
            }

            Spacer(Modifier.height(20.dp))
            GradientPrimaryButton(
                text = "Personalize my music",
                enabled = true,
                onClick = onContinue,
            )
            Spacer(Modifier.height(16.dp))
        }
    }
}

@Composable
private fun LanguageSelectCard(
    language: MusicLanguage,
    selected: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
) {
    val scale by animateFloatAsState(
        targetValue = if (selected) 1.02f else 1f,
        animationSpec = spring(stiffness = Spring.StiffnessMedium),
        label = "lang_scale_${language.name}",
    )
    val borderBrush = if (selected) {
        Brush.linearGradient(listOf(ObRed, ObOrange))
    } else {
        Brush.linearGradient(listOf(Color(0xFFE7D3C7), Color(0xFFE7D3C7)))
    }
    val bgColor = if (selected) Color(0xFFFFEDE0) else Color.White.copy(alpha = 0.86f)

    Box(
        modifier = modifier
            .graphicsLayer {
                scaleX = scale
                scaleY = scale
            }
            .clip(RoundedCornerShape(18.dp))
            .background(bgColor)
            .border(if (selected) 2.dp else 1.dp, borderBrush, RoundedCornerShape(18.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 12.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = language.englishName,
                    fontFamily = ObDisplayFont,
                    fontWeight = FontWeight.W700,
                    fontSize = 15.sp,
                    color = ObInkPrimary,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                if (language.nativeLabel != language.englishName) {
                    Text(
                        text = language.nativeLabel,
                        fontFamily = ObDisplayFont,
                        fontWeight = FontWeight.W500,
                        fontSize = 13.sp,
                        color = if (selected) ObRed else ObInkSecondary,
                        maxLines = 1,
                    )
                }
            }
            AnimatedVisibility(
                visible = selected,
                enter = scaleIn(spring(dampingRatio = Spring.DampingRatioMediumBouncy)) + fadeIn(),
                exit = scaleOut() + fadeOut(),
            ) {
                Box(
                    modifier = Modifier
                        .size(22.dp)
                        .clip(CircleShape)
                        .background(Brush.linearGradient(listOf(ObRed, ObOrange))),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = SfIcons.Check,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(13.dp),
                    )
                }
            }
        }
    }
}

@Composable
private fun StageFourWelcome(
    displayName: String,
    reducedMotion: Boolean,
    onFinish: () -> Unit,
) {
    val heroAlpha = remember { Animatable(if (reducedMotion) 1f else 0f) }
    val heroScale = remember { Animatable(if (reducedMotion) 1f else 0.85f) }
    val particleAnim = remember { Animatable(if (reducedMotion) 1f else 0f) }

    LaunchedEffect(reducedMotion) {
        if (!reducedMotion) {
            launch { heroAlpha.animateTo(1f, tween(480)) }
            launch {
                heroScale.animateTo(
                    1f,
                    spring(dampingRatio = Spring.DampingRatioMediumBouncy, stiffness = Spring.StiffnessMediumLow),
                )
            }
            particleAnim.animateTo(1f, tween(1400, easing = FastOutSlowInEasing))
        }
    }

    val pulseTransition = rememberInfiniteTransition(label = "welcome_waveform")
    val wavePhase by pulseTransition.animateFloat(
        initialValue = 0f,
        targetValue = (2f * PI).toFloat(),
        animationSpec = infiniteRepeatable(tween(1500, easing = LinearEasing), RepeatMode.Restart),
        label = "wave_phase",
    )

    Box(modifier = Modifier.fillMaxSize()) {
        // Subtle orange and red celebration particles
        if (!reducedMotion) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val cx = size.width * 0.5f
                val cy = size.height * 0.36f
                val p = particleAnim.value
                val alphaFade = (1f - p * 0.65f).coerceIn(0f, 0.72f)
                for (i in 0 until 18) {
                    val angle = (i / 18f) * 2f * PI.toFloat() + 0.25f
                    val dist = (70f + (i % 4) * 55f) * p
                    val px = cx + cos(angle) * dist
                    val py = cy + sin(angle) * dist - p * 28f
                    drawCircle(
                        color = if (i % 2 == 0) ObOrange.copy(alpha = alphaFade) else ObRed.copy(alpha = alphaFade),
                        radius = (3f + (i % 3) * 2.2f).dp.toPx(),
                        center = Offset(px, py),
                    )
                }
            }
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 24.dp, vertical = 20.dp)
                .graphicsLayer {
                    alpha = heroAlpha.value
                    scaleX = heroScale.value
                    scaleY = heroScale.value
                },
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
        ) {
            // Animated 7-bar orange-to-red music waveform
            Row(
                modifier = Modifier.height(58.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                ObWaveformHeights.forEachIndexed { index, baseDp ->
                    val amp = if (reducedMotion) 1f else {
                        0.72f + 0.28f * kotlin.math.abs(sin(wavePhase + index * 0.7f))
                    }
                    Box(
                        modifier = Modifier
                            .width(6.dp)
                            .height((baseDp * amp).dp)
                            .clip(CircleShape)
                            .background(Brush.verticalGradient(listOf(ObOrange, ObRed))),
                    )
                }
            }

            Spacer(Modifier.height(24.dp))

            Text(
                text = "WELCOME,",
                fontFamily = ObDisplayFont,
                fontWeight = FontWeight.W800,
                fontSize = 18.sp,
                letterSpacing = 3.sp,
                color = ObInkSecondary,
            )

            Spacer(Modifier.height(6.dp))

            Text(
                text = displayName.ifBlank { "MUSIC LOVER" },
                fontFamily = ObDisplayFont,
                fontWeight = FontWeight.W900,
                fontSize = 42.sp,
                lineHeight = 46.sp,
                textAlign = TextAlign.Center,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
                style = TextStyle(brush = Brush.linearGradient(listOf(ObRed, ObOrange))),
            )

            Spacer(Modifier.height(18.dp))

            Text(
                text = "YOUR MUSIC.\nYOUR WORLD.",
                fontFamily = ObDisplayFont,
                fontWeight = FontWeight.W900,
                fontSize = 26.sp,
                lineHeight = 30.sp,
                textAlign = TextAlign.Center,
                color = ObInkPrimary,
            )

            Spacer(Modifier.height(10.dp))

            Text(
                text = "LET'S SAMBAVAM!",
                fontFamily = ObDisplayFont,
                fontWeight = FontWeight.W900,
                fontSize = 22.sp,
                letterSpacing = 1.5.sp,
                style = TextStyle(brush = Brush.linearGradient(listOf(ObOrange, ObRed))),
            )

            Spacer(Modifier.height(34.dp))

            GradientPrimaryButton(
                text = "Let's Go",
                enabled = true,
                onClick = onFinish,
            )

            Spacer(Modifier.height(28.dp))

            Text(
                text = "ISAI Sambavam",
                fontFamily = ObDisplayFont,
                fontWeight = FontWeight.W800,
                fontSize = 14.sp,
                color = ObInkPrimary.copy(alpha = 0.78f),
            )
            Text(
                text = "by Niranjan",
                fontFamily = ObDisplayFont,
                fontWeight = FontWeight.W600,
                fontSize = 12.5.sp,
                color = Color(0xFFAC311C),
            )
        }
    }
}

@Composable
private fun GradientPrimaryButton(
    text: String,
    enabled: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val shape = CircleShape
    Button(
        onClick = onClick,
        enabled = enabled,
        shape = shape,
        colors = ButtonDefaults.buttonColors(
            containerColor = Color.Transparent,
            disabledContainerColor = Color(0xFFE7D3C7),
            contentColor = Color.White,
            disabledContentColor = ObInkSecondary.copy(alpha = 0.6f),
        ),
        contentPadding = PaddingValues(),
        modifier = modifier
            .fillMaxWidth()
            .height(54.dp)
            .clip(shape)
            .background(
                brush = if (enabled) {
                    Brush.horizontalGradient(listOf(ObRed, ObOrange))
                } else {
                    Brush.horizontalGradient(listOf(Color(0xFFE7D3C7), Color(0xFFE7D3C7)))
                },
            ),
    ) {
        Text(
            text = text,
            fontFamily = ObDisplayFont,
            fontWeight = FontWeight.W800,
            fontSize = 16.sp,
            letterSpacing = 0.3.sp,
        )
    }
}
