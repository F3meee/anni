import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { colors } from '../theme';
import { Background } from './Background';
import { DotDigits } from './DotDigits';
import { Glass, GlassButton } from './Glass';
import { LimePill } from './LimePill';

export function YearStepper({ value, onChange, min, max }: { value: number; onChange: (n: number) => void; min: number; max: number }) {
  const step = (d: number) => {
    const n = Math.max(min, Math.min(max, value + d));
    if (n !== value) {
      onChange(n);
      Haptics.selectionAsync();
    }
  };
  return (
    <View style={styles.stepper}>
      <GlassButton label="Meno" onPress={() => step(-1)} size={52}>
        <Ionicons name="remove" size={24} color="#fff" />
      </GlassButton>
      <DotDigits value={String(value)} dot={5} gap={3} />
      <GlassButton label="Più" onPress={() => step(1)} size={52}>
        <Ionicons name="add" size={24} color="#fff" />
      </GlassButton>
    </View>
  );
}

export function Onboarding() {
  const store = useStore();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [year, setYear] = useState(2000);

  return (
    <View style={{ flex: 1 }}>
      <Background tint="#3D6BFF" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.root, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 30 }]}>
          <View>
            <Text style={styles.kicker}>Benvenuto</Text>
            <Text style={styles.title}>La tua vita,{'\n'}anno per anno.</Text>
            <Text style={styles.body}>
              Una foto per ogni anno per vedere chi eri, e post-it per gli anni che verranno per decidere chi vuoi diventare.
            </Text>
          </View>

          <View style={{ gap: 18 }}>
            <Glass radius={28}>
              <View style={{ padding: 20, gap: 18 }}>
                <Text style={styles.label}>Come ti chiami?</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Il tuo nome"
                  placeholderTextColor={colors.textFaint}
                  style={styles.input}
                  returnKeyType="done"
                />
                <View style={styles.sep} />
                <Text style={styles.label}>In che anno sei nato?</Text>
                <YearStepper value={year} onChange={setYear} min={1920} max={store.currentYear} />
              </View>
            </Glass>
            <View style={{ alignItems: 'center' }}>
              <LimePill label="Inizia" onPress={() => store.setProfile(year, name.trim())}>
                <Text style={styles.cta}>Inizia</Text>
                <Ionicons name="arrow-forward" size={20} color={colors.limeInk} />
              </LimePill>
            </View>
            <Text style={styles.privacy}>
              <Ionicons name="lock-closed" size={12} color={colors.textFaint} /> Tutto resta solo su questo telefono.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 22, justifyContent: 'space-between' },
  kicker: { color: colors.lime, fontSize: 15, fontWeight: '600', marginBottom: 10 },
  title: { color: '#fff', fontSize: 40, fontWeight: '300', letterSpacing: -1, lineHeight: 46 },
  body: { color: colors.textSoft, fontSize: 16, lineHeight: 23, marginTop: 14, fontWeight: '400' },
  label: { color: colors.textSoft, fontSize: 14, fontWeight: '500' },
  input: { color: '#fff', fontSize: 22, fontWeight: '400', paddingVertical: 4 },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: colors.hairline },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cta: { color: colors.limeInk, fontSize: 17, fontWeight: '700' },
  privacy: { color: colors.textFaint, textAlign: 'center', fontSize: 13 },
});
