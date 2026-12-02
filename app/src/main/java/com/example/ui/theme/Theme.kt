package com.example.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

private val KlipCutDarkColorScheme = darkColorScheme(
    primary = ElectricCoral,
    onPrimary = Color.White,
    primaryContainer = ElectricCoralContainer,
    onPrimaryContainer = OnElectricCoralContainer,
    secondary = StudioMint,
    onSecondary = StudioObsidian,
    secondaryContainer = StudioMintContainer,
    onSecondaryContainer = OnStudioMintContainer,
    tertiary = WarmAmber,
    onTertiary = StudioObsidian,
    tertiaryContainer = WarmAmberContainer,
    onTertiaryContainer = Color(0xFFFFE5B8),
    background = StudioObsidian,
    onBackground = IvoryInk,
    surface = StudioSlate,
    onSurface = IvoryInk,
    surfaceVariant = StudioSlateElevated,
    onSurfaceVariant = MutedSlateInk,
    surfaceContainerLowest = StudioObsidian,
    surfaceContainerLow = StudioSlate,
    surfaceContainer = StudioSlateElevated,
    surfaceContainerHigh = StudioSlateBright,
    outline = StudioOutline,
    outlineVariant = Color(0xFF212836),
    error = StudioError,
    onError = Color.White,
    errorContainer = StudioErrorContainer,
    onErrorContainer = OnStudioErrorContainer
)

private val KlipCutLightColorScheme = lightColorScheme(
    primary = ElectricCoralDark,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFFFDAD2),
    onPrimaryContainer = Color(0xFF3E0A00),
    secondary = Color(0xFF008F6B),
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFC3F7E5),
    onSecondaryContainer = Color(0xFF002117),
    background = DaylightCanvas,
    onBackground = DaylightInk,
    surface = DaylightSurface,
    onSurface = DaylightInk,
    surfaceVariant = DaylightSurfaceVariant,
    onSurfaceVariant = DaylightMutedInk,
    outline = DaylightOutline
)

val KlipCutShapes = Shapes(
    extraSmall = RoundedCornerShape(8.dp),
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(22.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

@Composable
fun KlipCutTheme(
    darkTheme: Boolean = true,
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) KlipCutDarkColorScheme else KlipCutLightColorScheme

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        shapes = KlipCutShapes,
        content = content
    )
}
