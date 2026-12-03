import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Divisor, Linha, Secao } from '../../../components/ui';
import { cores } from '../../../theme';
import { dinheiro } from '../../../utils/formatters';

export function ResumoCheckout({ itens, subtotal, taxa, total, checkout, enderecoLoja }) {
  const destino =
    checkout.tipo === 'entrega'
      ? `🛵 Entrega em: ${checkout.endereco?.rua}, ${checkout.endereco?.numero} - ${checkout.endereco?.bairro}`
      : `🏪 Retirada em: ${enderecoLoja || ''}`;
  return (
    <Secao titulo="Resumo do pedido">
      {itens.map(({ produto, quantidade }) => (
        <Linha key={produto.id} esquerda={`${quantidade}x ${produto.nome}`} direita={dinheiro(produto.preco * quantidade)} />
      ))}
      <Divisor />
      <Linha esquerda="Subtotal" direita={dinheiro(subtotal)} />
      <Linha
        esquerda={checkout.tipo === 'entrega' ? 'Taxa de entrega' : 'Retirada no local'}
        direita={taxa ? dinheiro(taxa) : 'Grátis'}
        cor={taxa ? undefined : cores.sucesso}
      />
      <Divisor />
      <Linha esquerda="Total" direita={dinheiro(total)} forte />
      <Text style={s.info}>
        {destino}
        {'\n'}🧻 Guardanapo: {checkout.guardanapo ? 'sim' : 'não'}
      </Text>
    </Secao>
  );
}

const s = StyleSheet.create({
  info: { fontSize: 13, color: cores.textoSuave, marginTop: 10, lineHeight: 20 },
});
