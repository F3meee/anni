import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pickPhotos } from '../picker';
import { coverOf, useStore, type YearItem } from '../store';
import { photoUri, type Goal } from '../storage';
import { colors, paletteFor, POSTIT_COLORS, radius, type PostItColor } from '../theme';
import { Background } from './Background';
import { DotDigits } from './DotDigits';
import { Glass, GlassButton, GlassPill } from './Glass';
import { PhotoViewer } from './PhotoViewer';
import { PostIt } from './PostIt';
import { ageLabel, kindLabel } from './YearCard';

export function YearSheet({ item, onClose }: { item: YearItem | null; onClose: () => void }) {
  return (
    <Modal
      visible={!!item}
      animationType="slide"
      presentationStyle={Platform.OS === 'ios' ? 'pageSheet' : 'fullScreen'}
      onRequestClose={onClose}
    >
      {item ? <SheetBody year={item.year} onClose={onClose} /> : null}
    </Modal>
  );
}

function SheetBody({ year, onClose }: { year: number; onClose: () => void }) {
  const store = useStore();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const item = store.years.find((y) => y.year === year);
  const [viewer, setViewer] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  if (!item) return null;

  const isFuture = item.kind === 'future';
  const showPhotos = !isFuture;
  const showGoals = item.kind !== 'past';
  const cover = coverOf(item.entry);
  const tile = (width - 40 - 16) / 3;

  const add = async () => {
    const uris = await pickPhotos();
    if (!uris.length) return;
    setBusy(true);
    try {
      await store.addPhotos(year, uris);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Background tint={paletteFor(item.year, isFuture).vivid} glowAt="center" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingTop: Platform.OS === 'ios' ? 20 : insets.top + 12, paddingBottom: insets.bottom + 40 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>{kindLabel(item, store.currentYear)}</Text>
              <View style={{ marginVertical: 14 }}>
                <DotDigits value={String(item.year)} dot={7} gap={4} />
              </View>
              <Text style={styles.sub}>{ageLabel(item.age)}</Text>
            </View>
            <GlassButton onPress={onClose} label="Chiudi">
              <Ionicons name="close" size={24} color="#fff" />
            </GlassButton>
          </View>

          {showPhotos ? (
            <View style={styles.section}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>Foto</Text>
                <GlassPill onPress={add}>
                  <Ionicons name={busy ? 'hourglass-outline' : 'add'} size={18} color="#fff" />
                  <Text style={styles.pillText}>{busy ? 'Salvo…' : 'Aggiungi'}</Text>
                </GlassPill>
              </View>
              {item.entry.photos.length ? (
                <View style={styles.grid}>
                  {item.entry.photos.map((p, i) => (
                    <Pressable key={p.id} onPress={() => setViewer(i)} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
                      <Image source={{ uri: photoUri(p) }} style={[styles.thumb, { width: tile, height: tile * 1.25 }]} />
                      {cover?.id === p.id ? (
                        <View style={styles.coverBadge}>
                          <Ionicons name="star" size={11} color={colors.limeInk} />
                        </View>
                      ) : null}
                    </Pressable>
                  ))}
                </View>
              ) : (
                <Glass radius={radius.m} variant="clear">
                  <Pressable onPress={add} style={styles.emptyBox}>
                    <Ionicons name="images-outline" size={30} color={colors.textSoft} />
                    <Text style={styles.emptyText}>Scegli una o più foto dal rullino</Text>
                  </Pressable>
                </Glass>
              )}
            </View>
          ) : null}

          {showGoals ? <Goals year={year} goals={item.entry.goals} /> : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <PhotoViewer
        photos={item.entry.photos}
        start={viewer}
        coverId={cover?.id}
        onClose={() => setViewer(null)}
        onSetCover={(id) => store.setCover(year, id)}
        onDelete={(id) => store.removePhoto(year, id)}
      />
    </View>
  );
}

function Goals({ year, goals }: { year: number; goals: Goal[] }) {
  const store = useStore();
  const [text, setText] = useState('');
  const [color, setColor] = useState<PostItColor>(POSTIT_COLORS[0]);
  const [editing, setEditing] = useState<Goal | null>(null);

  const stick = () => {
    const t = text.trim();
    if (!t) return;
    store.addGoal(year, t, color);
    setText('');
    setColor(POSTIT_COLORS[(POSTIT_COLORS.indexOf(color) + 1) % POSTIT_COLORS.length]);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Obiettivi</Text>

      <Glass radius={radius.m} style={{ marginTop: 12 }}>
        <View style={{ padding: 14, gap: 12 }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Es. Correre una maratona, imparare lo spagnolo…"
            placeholderTextColor={colors.textFaint}
            style={styles.input}
            multiline
            maxLength={140}
          />
          <View style={styles.composerRow}>
            <View style={styles.swatches}>
              {POSTIT_COLORS.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setColor(c)}
                  accessibilityLabel="Colore post-it"
                  style={[styles.swatch, { backgroundColor: c }, color === c && styles.swatchOn]}
                />
              ))}
            </View>
            <GlassPill onPress={stick} tint={text.trim() ? 'rgba(201,167,255,0.5)' : undefined}>
              <Ionicons name="pin" size={16} color="#fff" />
              <Text style={styles.pillText}>Attacca</Text>
            </GlassPill>
          </View>
        </View>
      </Glass>

      <View style={styles.board}>
        {goals.map((g) => (
          <View key={g.id} style={styles.boardCell}>
            <PostIt goal={g} onPress={() => setEditing(g)} />
          </View>
        ))}
      </View>

      <GoalEditor
        goal={editing}
        onClose={() => setEditing(null)}
        onToggle={(g) => store.updateGoal(year, g.id, { done: !g.done })}
        onColor={(g, c) => store.updateGoal(year, g.id, { color: c })}
        onText={(g, t) => store.updateGoal(year, g.id, { text: t })}
        onDelete={(g) => store.removeGoal(year, g.id)}
      />
    </View>
  );
}

function GoalEditor({
  goal,
  onClose,
  onToggle,
  onColor,
  onText,
  onDelete,
}: {
  goal: Goal | null;
  onClose: () => void;
  onToggle: (g: Goal) => void;
  onColor: (g: Goal, c: PostItColor) => void;
  onText: (g: Goal, t: string) => void;
  onDelete: (g: Goal) => void;
}) {
  const [draft, setDraft] = useState('');
  const [local, setLocal] = useState<Goal | null>(null);
  if (goal && local?.id !== goal.id) {
    setLocal(goal);
    setDraft(goal.text);
  }
  const g = local;

  const close = () => {
    if (g && draft.trim() && draft.trim() !== g.text) onText(g, draft.trim());
    setLocal(null);
    onClose();
  };

  return (
    <Modal visible={!!goal} transparent animationType="fade" onRequestClose={close}>
      <Pressable style={styles.scrim} onPress={close}>
        {g ? (
          <Pressable onPress={() => {}} style={{ width: '100%' }}>
            <Glass radius={radius.l}>
              <View style={{ padding: 20, gap: 16 }}>
                <View style={[styles.editNote, { backgroundColor: g.color }]}>
                  <TextInput value={draft} onChangeText={setDraft} multiline style={styles.editInput} maxLength={140} />
                </View>
                <View style={styles.swatches}>
                  {POSTIT_COLORS.map((c) => (
                    <Pressable
                      key={c}
                      onPress={() => {
                        onColor(g, c);
                        setLocal({ ...g, color: c });
                      }}
                      style={[styles.swatch, { backgroundColor: c }, g.color === c && styles.swatchOn]}
                    />
                  ))}
                </View>
                <View style={styles.composerRow}>
                  <GlassPill
                    onPress={() => {
                      onToggle(g);
                      setLocal({ ...g, done: !g.done });
                      if (!g.done) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    }}
                    tint={g.done ? 'rgba(120,220,160,0.45)' : undefined}
                  >
                    <Ionicons name={g.done ? 'checkmark-circle' : 'ellipse-outline'} size={18} color="#fff" />
                    <Text style={styles.pillText}>{g.done ? 'Raggiunto!' : 'Segna raggiunto'}</Text>
                  </GlassPill>
                  <GlassButton
                    label="Elimina obiettivo"
                    tint="rgba(255,90,110,0.35)"
                    onPress={() =>
                      Alert.alert('Eliminare questo obiettivo?', undefined, [
                        { text: 'Annulla', style: 'cancel' },
                        {
                          text: 'Elimina',
                          style: 'destructive',
                          onPress: () => {
                            onDelete(g);
                            setLocal(null);
                            onClose();
                          },
                        },
                      ])
                    }
                  >
                    <Ionicons name="trash-outline" size={20} color="#fff" />
                  </GlassButton>
                </View>
              </View>
            </Glass>
          </Pressable>
        ) : null}
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  kicker: { color: colors.textSoft, fontSize: 15, fontWeight: '500', letterSpacing: 0.3 },
  sub: { color: colors.textSoft, fontSize: 17, fontWeight: '400' },
  section: { marginTop: 28 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sectionTitle: { color: '#fff', fontSize: 22, fontWeight: '600', letterSpacing: -0.3 },
  pillText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  thumb: { borderRadius: 14, backgroundColor: '#222' },
  coverBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: colors.lime,
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBox: { alignItems: 'center', gap: 10, paddingVertical: 34 },
  emptyText: { color: colors.textSoft, fontSize: 15 },
  input: { color: '#fff', fontSize: 16, minHeight: 44, textAlignVertical: 'top' },
  composerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  swatches: { flexDirection: 'row', gap: 10 },
  swatch: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: 'transparent' },
  swatchOn: { borderColor: '#fff', transform: [{ scale: 1.15 }] },
  board: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 22, rowGap: 22 },
  boardCell: { width: '47%' },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 20 },
  editNote: { borderRadius: 8, padding: 16, minHeight: 140 },
  editInput: { color: '#2A2418', fontSize: 18, fontWeight: '600', textAlignVertical: 'top' },
});
