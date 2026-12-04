import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Onboarding } from './src/components/Onboarding';
import { Home } from './src/Home';
import { StoreProvider, useStore } from './src/store';
import { colors } from './src/theme';

function Root() {
  const { ready, data } = useStore();
  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  return data.birthYear == null ? <Onboarding /> : <Home />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <View style={{ flex: 1, backgroundColor: colors.bg }}>
          <Root />
        </View>
        <StatusBar style="light" />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
