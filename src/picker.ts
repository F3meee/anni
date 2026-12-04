import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

/** Apre il rullino e restituisce gli URI delle foto scelte (vuoto se annulli). */
export async function pickPhotos(): Promise<string[]> {
  try {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 12,
      quality: 0.85,
      orderedSelection: true,
    });
    if (res.canceled) return [];
    return res.assets.map((a) => a.uri);
  } catch (e) {
    Alert.alert('Non riesco ad aprire il rullino', 'Controlla i permessi delle foto nelle impostazioni del telefono.');
    return [];
  }
}
