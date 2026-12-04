import { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import type { YearItem } from '../store';
import { colors, paletteFor } from '../theme';
import { Glass } from './Glass';

const TICK = 34;

/** La linea del tempo: una fila di puntini, uno per anno. Tocca per saltare. */
export function TimelineRuler({
  years,
  selected,
  onSelect,
  width,
}: {
  years: YearItem[];
  selected: number;
  onSelect: (index: number) => void;
  width: number;
}) {
  const ref = useRef<ScrollViewInstance>(null);
  const side = width / 2 - TICK / 2;

  useEffect(() => {
    ref.current?.scrollTo({ x: selected * TICK, animated: true });
  }, [selected]);

  return (
    <Glass radius={30} style={[styles.bar, { width }]}>
      <ScrollView
        ref={ref}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: side }}
      >
        {years.map((y, i) => {
          const isSel = i === selected;
          const has = y.kind === 'future' ? y.entry.goals.length > 0 : y.entry.photos.length > 0;
          const pal = paletteFor(y.year, y.kind === 'future');
          const showLabel = isSel || y.year % 10 === 0 || y.kind === 'now';
          return (
            <Pressable key={y.year} onPress={() => onSelect(i)} style={styles.tick} accessibilityLabel={`Vai al ${y.year}`}>
              <Text
                numberOfLines={1}
                style={[styles.label, isSel && styles.labelSel, y.kind === 'now' && !isSel && { color: colors.lime }]}
              >
                {showLabel ? y.year : ' '}
              </Text>
              {isSel ? (
                <View style={styles.marker} />
              ) : (
                <View
                  style={[
                    styles.dot,
                    has
                      ? { backgroundColor: pal.glow, width: 8, height: 8, borderRadius: 4 }
                      : { backgroundColor: y.kind === 'future' ? 'rgba(183,155,255,0.35)' : 'rgba(255,255,255,0.35)' },
                  ]}
                />
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </Glass>
  );
}

const styles = StyleSheet.create({
  bar: { height: 74, justifyContent: 'center' },
  tick: { width: TICK, height: 74, alignItems: 'center', justifyContent: 'center', gap: 8 },
  label: { color: colors.textFaint, fontSize: 10, fontWeight: '500', width: 60, textAlign: 'center', fontVariant: ['tabular-nums'] },
  labelSel: { color: '#fff', fontWeight: '700', fontSize: 12 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  marker: {
    width: 4,
    height: 20,
    borderRadius: 2,
    backgroundColor: colors.lime,
    shadowColor: colors.lime,
    shadowOpacity: 0.8,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
});
