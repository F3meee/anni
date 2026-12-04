import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Goal } from '../storage';

/** Rotazione stabile per ogni post-it (sembra attaccato a mano). */
export function tiltFor(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return ((Math.abs(h) % 7) - 3) * 1.1;
}

export function PostIt({
  goal,
  onPress,
  compact,
}: {
  goal: Goal;
  onPress?: () => void;
  compact?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.note,
        compact && styles.compact,
        { backgroundColor: goal.color, transform: [{ rotate: `${tiltFor(goal.id)}deg` }, { scale: pressed ? 0.96 : 1 }] },
      ]}
    >
      <View style={styles.tape} />
      <Text
        style={[styles.text, compact && styles.textCompact, goal.done && styles.done]}
        numberOfLines={compact ? 3 : 8}
      >
        {goal.text}
      </Text>
      {goal.done ? (
        <View style={styles.check}>
          <Ionicons name="checkmark-circle" size={compact ? 16 : 22} color="rgba(0,0,0,0.55)" />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  note: {
    minHeight: 120,
    padding: 14,
    paddingTop: 18,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  compact: { minHeight: 74, padding: 9, paddingTop: 12 },
  tape: {
    position: 'absolute',
    top: -7,
    alignSelf: 'center',
    width: 46,
    height: 14,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  text: { color: '#2A2418', fontSize: 16, lineHeight: 21, fontWeight: '600' },
  textCompact: { fontSize: 12, lineHeight: 15 },
  done: { textDecorationLine: 'line-through', opacity: 0.6 },
  check: { position: 'absolute', right: 6, bottom: 6 },
});
