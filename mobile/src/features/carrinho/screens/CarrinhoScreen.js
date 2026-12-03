import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Botao, Campo, Linha, Mensagem, Opcao, Quantidade, Secao, Tela } from '../../../components/ui';
import { useCart, useNavigation } from '../../../contexts';
import { cores } from '../../../theme';
import { dinheiro } from '../../../utils/formatters';

export default function CarrinhoScreen() {
  const { navegar, voltar } = useNavigation();
  const { itensCarrinho, definirQuantidade, subtotal, qtdItens, checkout, atualizarCheckout, limparCarrinho } = useCart();

  function esvaziar() {
    Alert.alert('Esvaziar carrinho', 'Remover todos os itens?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Esvaziar',
        style: 'destructive',
        onPress: () => {
          limparCarrinho();
          voltar();
        },
      },
    ]);
  }

  if (itensCarrinho.length === 0) {
    return (
      <Tela titulo="Carrinho">
        <Mensagem icone="🛒" texto="Seu carrinho está vazio." acao="Ver cardápio" onAcao={voltar} />
      </Tela>
    );
  }

  return (
    <Tela
      titulo="Carrinho"
      direita={
        <Pressable onPress={esvaziar} hitSlop={10}>
          <Text style={s.limpar}>Limpar</Text>
        </Pressable>
      }
      rodape={
        <View>
          <Linha esquerda={`Subtotal (${qtdItens} ${qtdItens === 1 ? 'item' : 'itens'})`} direita={dinheiro(subtotal)} forte />
          <Botao titulo="Continuar" onPress={() => navegar('Entrega')} style={{ marginTop: 10 }} />
        </View>
      }
    >
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <Secao titulo="Seu pedido">
          {itensCarrinho.map(({ produto, quantidade }, i) => (
            <View key={produto.id} style={[s.item, i > 0 && s.itemBorda]}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={s.nome}>{produto.nome}</Text>
                <Text style={s.unitario}>{dinheiro(produto.preco)} cada</Text>
                <Text style={s.totalItem}>{dinheiro(produto.preco * quantidade)}</Text>
              </View>
              <Quantidade valor={quantidade} onChange={(q) => definirQuantidade(produto, q)} />
            </View>
          ))}
          <Botao titulo="+ Adicionar mais itens" variante="secundario" onPress={voltar} style={{ marginTop: 12, height: 44 }} />
        </Secao>

        <Secao titulo="🧻 Precisa de guardanapo?">
          <Opcao titulo="Sim, por favor" selecionado={checkout.guardanapo} onPress={() => atualizarCheckout({ guardanapo: true })} />
          <Opcao
            titulo="Não precisa"
            subtitulo="Ajude o meio ambiente 🌱"
            selecionado={!checkout.guardanapo}
            onPress={() => atualizarCheckout({ guardanapo: false })}
          />
        </Secao>

        <Secao titulo="Observações">
          <Campo
            placeholder="Ex.: sem cebola, ponto da carne, molho à parte..."
            value={checkout.observacao}
            onChangeText={(t) => atualizarCheckout({ observacao: t })}
            multiline
            maxLength={200}
            style={{ marginBottom: 0 }}
          />
        </Secao>
      </ScrollView>
    </Tela>
  );
}

const s = StyleSheet.create({
  limpar: { color: '#fff', fontWeight: '700' },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  itemBorda: { borderTopWidth: 1, borderTopColor: cores.borda },
  nome: { fontSize: 15, fontWeight: '700', color: cores.texto },
  unitario: { fontSize: 13, color: cores.textoSuave, marginTop: 2 },
  totalItem: { fontSize: 15, fontWeight: '800', color: cores.sucesso, marginTop: 4 },
});
