// Estrutura padrão das telas: barra superior + conteúdo + rodapé opcional
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '../../contexts';
import { cores } from '../../theme';

export function Tela({ titulo, children, direita, corTopo = cores.primaria, semVoltar, rodape }) {
  const { podeVoltar, voltar } = useNavigation();
  return (
    <SafeAreaView style={[s.tela, { backgroundColor: corTopo }]} edges={['top']}>
      <View style={s.topo}>
        {podeVoltar && !semVoltar ? (
          <Pressable onPress={voltar} hitSlop={12} style={s.lateral} accessibilityLabel="Voltar">
            <Text style={s.voltar}>‹</Text>
          </Pressable>
        ) : (
          <View style={s.lateral} />
        )}
        <Text style={s.titulo} numberOfLines={1}>
          {titulo}
        </Text>
        <View style={[s.lateral, { alignItems: 'flex-end' }]}>{direita}</View>
      </View>
      <View style={s.conteudo}>{children}</View>
      {rodape ? (
        <SafeAreaView edges={['bottom']} style={s.rodape}>
          {rodape}
        </SafeAreaView>
      ) : (
        <SafeAreaView edges={['bottom']} style={{ backgroundColor: cores.fundo }} />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1 },
  topo: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12 },
  lateral: { width: 70, justifyContent: 'center' },
  voltar: { color: '#fff', fontSize: 34, lineHeight: 34, fontWeight: '300', paddingHorizontal: 6 },
  titulo: { flex: 1, color: '#fff', fontSize: 18, fontWeight: '700', textAlign: 'center' },
  conteudo: { flex: 1, backgroundColor: cores.fundo },
  rodape: { backgroundColor: cores.card, borderTopWidth: 1, borderTopColor: cores.borda, padding: 12, paddingHorizontal: 16 },
});
