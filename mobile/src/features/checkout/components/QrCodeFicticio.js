// Desenha um "QR code" ilustrativo (não é um QR real, apenas para a demonstração do Pix)
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { cores } from '../../../theme';

const N = 21;

function gerarMatriz(texto) {
  let seed = 0;
  for (const c of texto) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const aleatorio = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
  const quadroDeCanto = (r, c) => {
    for (const [r0, c0] of [[0, 0], [0, N - 7], [N - 7, 0]]) {
      if (r >= r0 && r < r0 + 7 && c >= c0 && c < c0 + 7) {
        const rr = r - r0;
        const cc = c - c0;
        return rr === 0 || rr === 6 || cc === 0 || cc === 6 || (rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4) ? 1 : 0;
      }
    }
    return null;
  };
  return Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => quadroDeCanto(r, c) ?? (aleatorio() > 0.5 ? 1 : 0)));
}

export function QrCodeFicticio({ texto }) {
  const matriz = useMemo(() => gerarMatriz(texto), [texto]);
  return (
    <View style={s.qr}>
      {matriz.map((linha, r) => (
        <View key={r} style={{ flexDirection: 'row' }}>
          {linha.map((v, c) => (
            <View key={c} style={{ width: 8, height: 8, backgroundColor: v ? '#111' : '#fff' }} />
          ))}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  qr: { alignSelf: 'center', padding: 10, backgroundColor: '#fff', borderWidth: 1, borderColor: cores.borda, borderRadius: 8 },
});
