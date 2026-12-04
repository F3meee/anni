import { BlurView } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius as R } from '../theme';

/** true su iPhone con iOS 26+: usiamo il vero Liquid Glass di Apple. */
export const hasLiquidGlass =
  Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

type Props = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  tint?: string;
  interactive?: boolean;
  variant?: 'regular' | 'clear';
};

/**
 * Superficie in vetro.
 * - iOS 26+: Liquid Glass nativo (expo-glass-effect)
 * - iOS precedenti: sfocatura di sistema
 * - Android: vetro "smerigliato" disegnato (riflesso + bordo luminoso)
 */
export function Glass({ children, style, radius = R.m, tint, interactive, variant = 'regular' }: Props) {
  if (hasLiquidGlass) {
    return (
      <GlassView
        glassEffectStyle={variant}
        tintColor={tint}
        isInteractive={interactive}
        colorScheme="dark"
        style={[{ borderRadius: radius, overflow: 'hidden' }, style]}
      >
        {children}
      </GlassView>
    );
  }

  return (
    <View style={[styles.fallback, { borderRadius: radius }, style]}>
      {Platform.OS === 'ios' ? (
        <BlurView intensity={variant === 'clear' ? 25 : 45} tint="systemUltraThinMaterialDark" style={StyleSheet.absoluteFill} />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(28,32,48,0.55)' }]} />
      )}
      {tint ? <View style={[StyleSheet.absoluteFill, { backgroundColor: tint, opacity: 0.35 }]} /> : null}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255,255,255,0.22)', 'rgba(255,255,255,0.04)', 'rgba(255,255,255,0.0)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}

/** Bottone rotondo in vetro. */
export function GlassButton({
  onPress,
  children,
  size = 48,
  style,
  tint,
  label,
}: {
  onPress: () => void;
  children: ReactNode;
  size?: number;
  style?: StyleProp<ViewStyle>;
  tint?: string;
  label: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.92 : 1 }] }, style]}
    >
      <Glass interactive radius={size / 2} tint={tint} style={{ width: size, height: size }}>
        <View style={styles.center}>{children}</View>
      </Glass>
    </Pressable>
  );
}

/** Bottone "pillola" in vetro con testo. */
export function GlassPill({
  onPress,
  children,
  style,
  tint,
}: {
  onPress: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tint?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.96 : 1 }] }, style]}
    >
      <Glass interactive radius={999} tint={tint}>
        <View style={styles.pill}>{children}</View>
      </Glass>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fallback: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.hairline,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pill: { paddingHorizontal: 18, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
