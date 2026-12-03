// Painel da lanchonete: indicadores do dia + abas de pedidos e cardápio
import React, { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Tela } from '../../../components/ui';
import { INTERVALOS } from '../../../constants/pedido';
import { useAuth } from '../../../contexts';
import { usePolling } from '../../../hooks/usePolling';
import { adminApi } from '../../../services/api';
import { cores } from '../../../theme';
import { CardapioTab } from '../components/CardapioTab';
import { PedidosTab } from '../components/PedidosTab';
import { ResumoIndicadores } from '../components/ResumoIndicadores';

// Lembra a aba aberta ao voltar do formulário de produto
let abaSalva = 'pedidos';

function Aba({ texto, ativa, onPress }) {
  return (
    <Pressable onPress={onPress} style={[s.aba, ativa && s.abaAtiva]} accessibilityRole="tab" accessibilityState={{ selected: ativa }}>
      <Text style={[s.abaTexto, ativa && { color: cores.admin }]}>{texto}</Text>
    </Pressable>
  );
}

export default function AdminHomeScreen() {
  const { sair } = useAuth();
  const [aba, setAbaEstado] = useState(abaSalva);
  const [resumo, setResumo] = useState(null);

  const setAba = (nova) => {
    abaSalva = nova;
    setAbaEstado(nova);
  };
  const carregarResumo = useCallback(() => adminApi.resumo().then(setResumo).catch(() => {}), []);
  usePolling(carregarResumo, INTERVALOS.admin);

  function confirmarSaida() {
    Alert.alert('Sair', 'Sair do painel?', [{ text: 'Cancelar' }, { text: 'Sair', onPress: sair }]);
  }

  return (
    <Tela
      titulo="Painel da lanchonete"
      corTopo={cores.admin}
      semVoltar
      direita={
        <Pressable onPress={confirmarSaida} hitSlop={10}>
          <Text style={s.sair}>Sair</Text>
        </Pressable>
      }
    >
      <ResumoIndicadores resumo={resumo} />
      <View style={s.abas}>
        <Aba texto="🧾 Pedidos" ativa={aba === 'pedidos'} onPress={() => setAba('pedidos')} />
        <Aba texto="🍔 Cardápio" ativa={aba === 'cardapio'} onPress={() => setAba('cardapio')} />
      </View>
      {aba === 'pedidos' ? <PedidosTab onMudou={carregarResumo} /> : <CardapioTab onMudou={carregarResumo} />}
    </Tela>
  );
}

const s = StyleSheet.create({
  sair: { color: '#fff', fontWeight: '700' },
  abas: { flexDirection: 'row', marginHorizontal: 16, marginTop: 10, backgroundColor: cores.adminClaro, borderRadius: 12, padding: 4 },
  aba: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  abaAtiva: { backgroundColor: cores.card },
  abaTexto: { fontWeight: '700', color: cores.textoSuave },
});
