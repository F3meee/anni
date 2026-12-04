import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Background } from './components/Background';
import { GlassButton } from './components/Glass';
import { LimePill } from './components/LimePill';
import { SettingsSheet } from './components/SettingsSheet';
import { TimelineRuler } from './components/TimelineRuler';
import { ageLabel, YearCard } from './components/YearCard';
import { YearSheet } from './components/YearSheet';
import { pickPhotos } from './picker';
import { useStore, type YearItem } from './store';
import { colors, paletteFor } from './theme';

export function Home() {
  const store = useStore();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const years = store.years;

  const cardW = Math.round(width * 0.74);
  const gap = 14;
  const step = cardW + gap;
  const side = (width - step) / 2;
  const cardH = Math.round(Math.min(height * 0.5, cardW * 1.38));

  const nowIndex = Math.max(0, years.findIndex((y) => y.kind === 'now'));
  const [selected, setSelected] = useState(nowIndex);
  const [openYear, setOpenYear] = useState<YearItem | null>(null);
  const [settings, setSettings] = useState(false);
  const scrollX = useRef(new Animated.Value(nowIndex * step)).current;
  const listRef = useRef<FlatList<YearItem>>(null);
  const selRef = useRef(nowIndex);

  const sel = years[Math.min(selected, years.length - 1)];
  const pal = sel ? paletteFor(sel.year, sel.kind === 'future') : undefined;

  const onScroll = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
        useNativeDriver: true,
        listener: (e: { nativeEvent: { contentOffset: { x: number } } }) => {
          const i = Math.max(0, Math.min(years.length - 1, Math.round(e.nativeEvent.contentOffset.x / step)));
          if (i !== selRef.current) {
            selRef.current = i;
            setSelected(i);
            Haptics.selectionAsync();
          }
        },
      }),
    [scrollX, step, years.length],
  );

  const jumpTo = useCallback(
    (i: number) => {
      listRef.current?.scrollToOffset({ offset: i * step, animated: true });
    },
    [step],
  );

  const addPhotosTo = useCallback(
    async (year: number) => {
      const uris = await pickPhotos();
      if (uris.length) {
        await store.addPhotos(year, uris);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    },
    [store],
  );

  if (!sel) return null;

  const name = store.data.name;
  const myAge = store.currentYear - (store.data.birthYear ?? store.currentYear);
  const isFuture = sel.kind === 'future';
  const summary = isFuture
    ? sel.entry.goals.length
      ? `${sel.entry.goals.length} ${sel.entry.goals.length === 1 ? 'obiettivo' : 'obiettivi'}`
      : 'Nessun obiettivo ancora'
    : sel.entry.photos.length
      ? `${sel.entry.photos.length} ${sel.entry.photos.length === 1 ? 'foto' : 'foto'}`
      : 'Nessuna foto ancora';

  return (
    <View style={{ flex: 1 }}>
      <Background tint={pal?.vivid} />

      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.hello}>{name ? `Ciao ${name}` : 'Ciao'}</Text>
          <Text style={styles.title}>La mia vita</Text>
        </View>
        <GlassButton label="Impostazioni" onPress={() => setSettings(true)}>
          <Ionicons name="options-outline" size={22} color="#fff" />
        </GlassButton>
      </View>

      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Animated.FlatList
          ref={listRef}
          data={years}
          horizontal
          keyExtractor={(y) => String(y.year)}
          showsHorizontalScrollIndicator={false}
          snapToInterval={step}
          decelerationRate="fast"
          disableIntervalMomentum
          contentContainerStyle={{ paddingHorizontal: side, alignItems: 'center' }}
          style={{ flexGrow: 0, height: cardH + 30 }}
          initialScrollIndex={nowIndex}
          getItemLayout={(_, i) => ({ length: step, offset: step * i, index: i })}
          onScroll={onScroll}
          scrollEventThrottle={16}
          initialNumToRender={5}
          windowSize={7}
          renderItem={({ item, index }) => (
            <View style={{ width: step, alignItems: 'center' }}>
              <YearCard
                item={item}
                index={index}
                width={cardW}
                height={cardH}
                step={step}
                scrollX={scrollX}
                currentYear={store.currentYear}
                onPress={() => setOpenYear(item)}
                onQuickAdd={() => addPhotosTo(item.year)}
              />
            </View>
          )}
        />
        <View style={styles.caption}>
          <Text style={styles.captionTitle}>
            {sel.age === 0 ? 'L’anno in cui sei nato' : sel.kind === 'now' ? `Oggi hai ${ageLabel(myAge)}` : isFuture ? `Avrai ${ageLabel(sel.age)}` : `Avevi ${ageLabel(sel.age)}`}
          </Text>
          <Text style={styles.captionSub}>{summary}</Text>
        </View>
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 10 }]}>
        <View style={styles.actions}>
          <GlassButton label="Vai a oggi" size={52} onPress={() => jumpTo(nowIndex)}>
            <Ionicons name="locate-outline" size={22} color="#fff" />
          </GlassButton>
          <LimePill
            label={isFuture ? 'Nuovo obiettivo' : 'Aggiungi foto'}
            onPress={() => (isFuture ? setOpenYear(sel) : addPhotosTo(sel.year))}
          >
            <Ionicons name={isFuture ? 'pin' : 'add'} size={20} color={colors.limeInk} />
            <Text style={styles.limeText}>{isFuture ? 'Obiettivo' : 'Foto'}</Text>
          </LimePill>
          <GlassButton label="Apri anno" size={52} onPress={() => setOpenYear(sel)}>
            <Ionicons name="expand-outline" size={22} color="#fff" />
          </GlassButton>
        </View>
        <TimelineRuler years={years} selected={selected} onSelect={jumpTo} width={width - 32} />
      </View>

      <YearSheet item={openYear} onClose={() => setOpenYear(null)} />
      <SettingsSheet visible={settings} onClose={() => setSettings(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22, paddingBottom: 6 },
  hello: { color: colors.textSoft, fontSize: 15, fontWeight: '400' },
  title: { color: '#fff', fontSize: 32, fontWeight: '300', letterSpacing: -0.8 },
  caption: { alignItems: 'center', marginTop: 6, gap: 4 },
  captionTitle: { color: '#fff', fontSize: 18, fontWeight: '500' },
  captionSub: { color: colors.textFaint, fontSize: 14 },
  bottom: { paddingHorizontal: 16, gap: 14 },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6 },
  limeText: { color: colors.limeInk, fontSize: 17, fontWeight: '700' },
});
