import { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { colors } from '../theme';

const DOTS = require('../../assets/ui/dots.png');
const GLOW = require('../../assets/ui/glow.png');

/**
 * Sfondo nero con griglia di puntini e un bagliore colorato
 * (il colore dell'anno selezionato) che sale dal basso.
 */
export function Background({ tint, glowAt = 'bottom' }: { tint?: string; glowAt?: 'bottom' | 'center' }) {
  const { width, height } = useWindowDimensions();
  const [shown, setShown] = useState(tint);
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (tint === shown) return;
    Animated.timing(fade, { toValue: 0, duration: 160, useNativeDriver: true }).start(() => {
      setShown(tint);
      Animated.timing(fade, { toValue: 1, duration: 520, useNativeDriver: true }).start();
    });
  }, [tint, shown, fade]);

  const size = width * 1.9;
  const top = glowAt === 'bottom' ? height - size * 0.42 : height * 0.18;

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]} pointerEvents="none">
      <Image source={DOTS} resizeMode="repeat" style={[StyleSheet.absoluteFill, { opacity: 0.9 }]} />
      {shown ? (
        <Animated.Image
          source={GLOW}
          tintColor={shown}
          style={{
            position: 'absolute',
            width: size,
            height: size * 0.8,
            left: (width - size) / 2,
            top,
            opacity: Animated.multiply(fade, 0.55),
          }}
        />
      ) : null}
    </View>
  );
}
