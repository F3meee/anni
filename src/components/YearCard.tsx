import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { coverOf, type YearItem } from '../store';
import { photoUri } from '../storage';
import { colors, paletteFor, radius } from '../theme';
import { DotDigits } from './DotDigits';
import { Glass } from './Glass';
import { PostIt } from './PostIt';

type Props = {
  item: YearItem;
  index: number;
  width: number;
  height: number;
  step: number;
  scrollX: Animated.Value;
  currentYear: number;
  onPress: () => void;
  onQuickAdd: () => void;
};

export function ageLabel(age: number): string {
  if (age === 0) return 'Nascita';
  return age === 1 ? '1 anno' : `${age} anni`;
}

export function kindLabel(item: YearItem, currentYear: number): string {
  if (item.kind === 'now') return 'Oggi';
  if (item.kind === 'future') {
    const n = item.year - currentYear;
    return n === 1 ? 'Tra 1 anno' : `Tra ${n} anni`;
  }
  return 'Ricordo';
}

export function YearCard({ item, index, width, height, step, scrollX, currentYear, onPress, onQuickAdd }: Props) {
  const inputRange = [(index - 1) * step, index * step, (index + 1) * step];
  const scale = scrollX.interpolate({ inputRange, outputRange: [0.86, 1, 0.86], extrapolate: 'clamp' });
  const opacity = scrollX.interpolate({ inputRange, outputRange: [0.5, 1, 0.5], extrapolate: 'clamp' });

  const pal = paletteFor(item.year, item.kind === 'future');
  const cover = coverOf(item.entry);
  const isFuture = item.kind === 'future';
  const empty = isFuture ? item.entry.goals.length === 0 : item.entry.photos.length === 0;
  const dot = Math.max(4, Math.floor(width / 62));

  return (
    <Animated.View style={{ width, height, opacity, transform: [{ scale }] }}>
      <Pressable
        style={({ pressed }) => [styles.card, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}
        onPress={empty && !isFuture ? onQuickAdd : onPress}
        accessibilityRole="button"
        accessibilityLabel={`Anno ${item.year}, ${ageLabel(item.age)}`}
      >
        {/* Fondo: gradiente vivido che "brilla" dai bordi */}
        <LinearGradient
          colors={[pal.vivid, pal.deep, pal.deep, pal.vivid]}
          locations={[0, 0.38, 0.62, 1]}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {cover && !isFuture ? (
          <>
            <Image source={{ uri: photoUri(cover) }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <LinearGradient
              colors={['rgba(0,0,0,0.35)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.05)', pal.deep]}
              locations={[0, 0.25, 0.55, 1]}
              style={StyleSheet.absoluteFill}
            />
            <LinearGradient
              colors={['transparent', pal.vivid]}
              start={{ x: 0.5, y: 0.55 }}
              end={{ x: 0.5, y: 1.15 }}
              style={[StyleSheet.absoluteFill, { opacity: 0.55 }]}
            />
          </>
        ) : null}

        {/* riflesso in alto, come il vetro */}
        <LinearGradient
          colors={['rgba(255,255,255,0.28)', 'rgba(255,255,255,0)']}
          end={{ x: 0.5, y: 0.22 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View style={styles.top}>
          <Text style={styles.kicker}>{kindLabel(item, currentYear)}</Text>
          {item.kind === 'now' ? (
            <View style={styles.nowDot} />
          ) : item.entry.photos.length > 1 ? (
            <Glass radius={999}>
              <View style={styles.badge}>
                <Ionicons name="images-outline" size={13} color="#fff" />
                <Text style={styles.badgeText}>{item.entry.photos.length}</Text>
              </View>
            </Glass>
          ) : null}
        </View>

        {isFuture && item.entry.goals.length ? (
          <View style={styles.noteGrid}>
            {item.entry.goals.slice(0, 4).map((g) => (
              <View key={g.id} style={styles.noteCell}>
                <PostIt goal={g} compact />
              </View>
            ))}
          </View>
        ) : empty ? (
          <View style={styles.emptyInner}>
            <View style={styles.plusCircle}>
              <Ionicons name={isFuture ? 'create-outline' : 'add'} size={isFuture ? 26 : 32} color="#fff" />
            </View>
            <Text style={styles.emptyText}>
              {isFuture ? 'Chi vuoi diventare?\nScrivi un obiettivo' : 'Aggiungi una foto\ndi questo anno'}
            </Text>
          </View>
        ) : (
          <View style={{ flex: 1 }} />
        )}

        <View style={styles.footer}>
          <DotDigits value={String(item.year)} dot={dot} gap={Math.round(dot * 0.55)} />
          <Text style={styles.age}>{ageLabel(item.age)}</Text>
        </View>

        <View pointerEvents="none" style={[styles.rim, { borderColor: pal.glow }]} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: radius.card, overflow: 'hidden', backgroundColor: '#0b0b12' },
  rim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius.card, borderWidth: 1, opacity: 0.45 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 22, paddingBottom: 0 },
  kicker: { color: '#fff', fontSize: 16, fontWeight: '500', letterSpacing: 0.2 },
  nowDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.lime,
    shadowColor: colors.lime,
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6 },
  badgeText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  emptyInner: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  plusCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { color: colors.textSoft, textAlign: 'center', fontSize: 15, lineHeight: 21, fontWeight: '400' },
  noteGrid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, paddingTop: 22, gap: 12, alignContent: 'flex-start' },
  noteCell: { width: '46%' },
  footer: { alignItems: 'center', paddingBottom: 26, paddingTop: 12, gap: 10 },
  age: { color: colors.textSoft, fontSize: 15, fontWeight: '400', letterSpacing: 0.3 },
});
