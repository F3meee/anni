import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '../theme';

/** Il bottone principale: pillola lime luminosa. */
export function LimePill({ onPress, children, label }: { onPress: () => void; children: ReactNode; label: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.95 : 1 }] })}
    >
      <View style={styles.pill}>{children}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: 56,
    minWidth: 150,
    paddingHorizontal: 24,
    borderRadius: 28,
    backgroundColor: colors.lime,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: colors.lime,
    shadowOpacity: 0.55,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
});
