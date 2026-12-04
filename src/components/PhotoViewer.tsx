import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Image, Modal, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { photoUri, type Photo } from '../storage';
import { colors } from '../theme';
import { GlassButton, GlassPill } from './Glass';

export function PhotoViewer({
  photos,
  start,
  coverId,
  onClose,
  onSetCover,
  onDelete,
}: {
  photos: Photo[];
  start: number | null;
  coverId?: string;
  onClose: () => void;
  onSetCover: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(start ?? 0);
  const listRef = useRef<FlatList<Photo>>(null);

  useEffect(() => {
    if (start != null) setIndex(start);
  }, [start]);

  const current = photos[index];
  useEffect(() => {
    if (start != null && photos.length === 0) onClose();
  }, [photos.length, start, onClose]);

  return (
    <Modal visible={start != null} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.root}>
        <FlatList
          ref={listRef}
          data={photos}
          horizontal
          pagingEnabled
          initialScrollIndex={Math.min(start ?? 0, Math.max(photos.length - 1, 0))}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          keyExtractor={(p) => p.id}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => (
            <Image source={{ uri: photoUri(item) }} style={{ width, height }} resizeMode="contain" />
          )}
        />
        <View style={[styles.top, { top: insets.top + 10 }]}>
          <Text style={styles.counter}>
            {photos.length ? `${Math.min(index + 1, photos.length)} / ${photos.length}` : ''}
          </Text>
          <GlassButton label="Chiudi" onPress={onClose}>
            <Ionicons name="close" size={24} color="#fff" />
          </GlassButton>
        </View>
        {current ? (
          <View style={[styles.bottom, { bottom: insets.bottom + 20 }]}>
            <GlassPill
              onPress={() => onSetCover(current.id)}
              tint={coverId === current.id ? 'rgba(255,210,122,0.45)' : undefined}
            >
              <Ionicons name={coverId === current.id ? 'star' : 'star-outline'} size={18} color="#fff" />
              <Text style={styles.pillText}>{coverId === current.id ? 'Copertina' : 'Usa come copertina'}</Text>
            </GlassPill>
            <GlassButton
              label="Elimina foto"
              tint="rgba(255,90,110,0.35)"
              onPress={() =>
                Alert.alert('Eliminare la foto?', 'Verrà tolta solo dall’app, non dal rullino.', [
                  { text: 'Annulla', style: 'cancel' },
                  {
                    text: 'Elimina',
                    style: 'destructive',
                    onPress: () => {
                      onDelete(current.id);
                      setIndex((i) => Math.max(0, Math.min(i, photos.length - 2)));
                    },
                  },
                ])
              }
            >
              <Ionicons name="trash-outline" size={20} color="#fff" />
            </GlassButton>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: 'rgba(5,6,12,0.97)' },
  top: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  counter: { color: colors.textSoft, fontWeight: '700', fontSize: 15 },
  bottom: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pillText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
