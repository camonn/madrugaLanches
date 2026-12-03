// Mostra a tela que está no topo da pilha de navegação
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuth, useNavigation } from '../contexts';
import { cores } from '../theme';
import { ROTAS } from './routes';

export function AppNavigator() {
  const { carregando } = useAuth();
  const { telaAtual } = useNavigation();

  if (carregando) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.primaria }}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }
  const Tela = ROTAS[telaAtual.nome];
  return <Tela key={telaAtual.nome + (telaAtual.params?.id ?? '')} params={telaAtual.params} />;
}
