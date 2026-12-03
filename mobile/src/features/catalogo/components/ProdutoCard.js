import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Botao, Quantidade } from '../../../components/ui';
import { cores, raio } from '../../../theme';
import { dinheiro } from '../../../utils/formatters';

export function ProdutoCard({ produto, icone, quantidade, onQuantidade }) {
  return (
    <View style={[s.cartao, quantidade > 0 && { borderColor: cores.primaria }]}>
      {produto.imagem ? (
        <Image source={{ uri: produto.imagem }} style={s.imagem} />
      ) : (
        <View style={s.imagem}>
          <Text style={{ fontSize: 34 }}>{icone || '🍽️'}</Text>
        </View>
      )}
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={s.nome}>{produto.nome}</Text>
        {produto.descricao ? (
          <Text style={s.descricao} numberOfLines={2}>
            {produto.descricao}
          </Text>
        ) : null}
        <View style={s.linhaPreco}>
          <Text style={s.preco}>{dinheiro(produto.preco)}</Text>
          {quantidade > 0 ? (
            <Quantidade valor={quantidade} onChange={onQuantidade} pequeno />
          ) : (
            <Botao titulo="+ Adicionar" onPress={() => onQuantidade(1)} style={s.botaoAdd} />
          )}
        </View>
        {quantidade > 1 ? <Text style={s.subtotal}>Subtotal: {dinheiro(produto.preco * quantidade)}</Text> : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  cartao: { flexDirection: 'row', backgroundColor: cores.card, borderRadius: raio, padding: 12, marginBottom: 10, borderWidth: 1.5, borderColor: cores.borda },
  imagem: { width: 84, height: 84, borderRadius: 12, backgroundColor: cores.primariaClara, alignItems: 'center', justifyContent: 'center' },
  nome: { fontSize: 16, fontWeight: '700', color: cores.texto },
  descricao: { fontSize: 13, color: cores.textoSuave, marginTop: 2, lineHeight: 18 },
  linhaPreco: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  preco: { fontSize: 16, fontWeight: '800', color: cores.primaria },
  botaoAdd: { height: 34, paddingHorizontal: 12, borderRadius: 10 },
  subtotal: { fontSize: 12, color: cores.textoSuave, marginTop: 4, textAlign: 'right' },
});
