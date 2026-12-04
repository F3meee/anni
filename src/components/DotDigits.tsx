import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

// Font 5x7 a puntini, come i display a matrice di punti.
const FONT: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
};

type Props = { value: string; dot?: number; gap?: number; color?: string; dim?: string };

/** Numeri disegnati a puntini (stile "dot matrix"). */
export const DotDigits = memo(function DotDigits({ value, dot = 5, gap = 3, color = '#fff', dim = 'rgba(255,255,255,0.08)' }: Props) {
  const step = dot + gap;
  return (
    <View style={styles.row} accessibilityLabel={value} accessible>
      {value.split('').map((ch, ci) => {
        const glyph = FONT[ch];
        if (!glyph) return <View key={ci} style={{ width: step * 2 }} />;
        return (
          <View key={ci} style={{ marginRight: ci < value.length - 1 ? step * 1.4 : 0 }}>
            {glyph.map((row, ri) => (
              <View key={ri} style={[styles.row, { marginBottom: ri < 6 ? gap : 0 }]}>
                {row.split('').map((b, bi) => (
                  <View
                    key={bi}
                    style={{
                      width: dot,
                      height: dot,
                      borderRadius: dot / 2,
                      marginRight: bi < 4 ? gap : 0,
                      backgroundColor: b === '1' ? color : dim,
                    }}
                  />
                ))}
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
});

export function dotDigitsWidth(len: number, dot = 5, gap = 3): number {
  const step = dot + gap;
  return len * (5 * dot + 4 * gap) + (len - 1) * step * 1.4;
}

const styles = StyleSheet.create({ row: { flexDirection: 'row' } });
