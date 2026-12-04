import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { colors } from '../theme';
import { Background } from './Background';
import { Glass, GlassButton, GlassPill } from './Glass';
import { YearStepper } from './Onboarding';
import { DotDigits } from './DotDigits';

export function SettingsSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const store = useStore();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(store.data.name);

  useEffect(() => {
    if (visible) setName(store.data.name);
  }, [visible, store.data.name]);

  const close = () => {
    if (store.data.birthYear != null && name.trim() !== store.data.name) store.setProfile(store.data.birthYear, name.trim());
    onClose();
  };

  const withPhotos = store.years.filter((y) => y.entry.photos.length > 0).length;
  const goals = store.years.reduce((n, y) => n + y.entry.goals.length, 0);
  const reached = store.years.reduce((n, y) => n + y.entry.goals.filter((g) => g.done).length, 0);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle={Platform.OS === 'ios' ? 'pageSheet' : 'fullScreen'}
      onRequestClose={close}
    >
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <Background tint="#8B5CF6" glowAt="center" />
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: Platform.OS === 'ios' ? 20 : insets.top + 12, paddingBottom: insets.bottom + 40, gap: 16 }}>
          <View style={styles.header}>
            <Text style={styles.title}>Impostazioni</Text>
            <GlassButton label="Chiudi" onPress={close}>
              <Ionicons name="close" size={24} color="#fff" />
            </GlassButton>
          </View>

          <View style={styles.stats}>
            <Stat value={withPhotos} label="anni con foto" />
            <Stat value={goals} label="obiettivi" />
            <Stat value={reached} label="raggiunti" />
          </View>

          <Glass radius={28}>
            <View style={{ padding: 20, gap: 16 }}>
              <Text style={styles.label}>Nome</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Il tuo nome"
                placeholderTextColor={colors.textFaint}
                style={styles.input}
              />
              <View style={styles.sep} />
              <Text style={styles.label}>Anno di nascita</Text>
              {store.data.birthYear != null ? (
                <YearStepper
                  value={store.data.birthYear}
                  min={1920}
                  max={store.currentYear}
                  onChange={(y) => store.setProfile(y, name.trim())}
                />
              ) : null}
              <View style={styles.sep} />
              <Text style={styles.label}>Anni nel futuro da mostrare</Text>
              <YearStepper value={store.data.futureYears} min={1} max={50} onChange={store.setFutureYears} />
            </View>
          </Glass>

          <Glass radius={28}>
            <View style={{ padding: 20, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <Ionicons name="lock-closed" size={20} color={colors.lime} />
              <Text style={styles.note}>
                Foto e obiettivi sono salvati solo su questo telefono. Nessun cloud, nessun account. Se disinstalli l’app, i dati vengono cancellati.
              </Text>
            </View>
          </Glass>

          <View style={{ alignItems: 'center', marginTop: 8 }}>
            <GlassPill
              tint="rgba(255,90,110,0.3)"
              onPress={() =>
                Alert.alert('Cancellare tutto?', 'Tutte le foto e gli obiettivi salvati nell’app verranno eliminati. Le foto nel rullino restano.', [
                  { text: 'Annulla', style: 'cancel' },
                  {
                    text: 'Cancella tutto',
                    style: 'destructive',
                    onPress: () => {
                      onClose();
                      store.resetAll();
                    },
                  },
                ])
              }
            >
              <Ionicons name="trash-outline" size={18} color="#fff" />
              <Text style={styles.pillText}>Ricomincia da capo</Text>
            </GlassPill>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <Glass radius={24} style={{ flex: 1 }}>
      <View style={{ paddingVertical: 18, alignItems: 'center', gap: 10 }}>
        <DotDigits value={String(value)} dot={4} gap={2} />
        <Text style={styles.statLabel}>{label}</Text>
      </View>
    </Glass>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: '#fff', fontSize: 32, fontWeight: '300', letterSpacing: -0.8 },
  stats: { flexDirection: 'row', gap: 10 },
  statLabel: { color: colors.textSoft, fontSize: 12 },
  label: { color: colors.textSoft, fontSize: 14, fontWeight: '500' },
  input: { color: '#fff', fontSize: 20, paddingVertical: 4 },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: colors.hairline },
  note: { color: colors.textSoft, fontSize: 14, lineHeight: 20, flex: 1 },
  pillText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
