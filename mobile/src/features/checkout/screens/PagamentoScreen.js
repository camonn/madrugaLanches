import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Botao, Campo, Chip, Erro, Opcao, Secao, Tela } from '../../../components/ui';
import { BANDEIRAS_CARTAO } from '../../../constants/pedido';
import { useAuth, useCart, useNavigation } from '../../../contexts';
import { useLoja } from '../../../hooks/useLoja';
import { pedidosApi } from '../../../services/api';
import { cores } from '../../../theme';
import { dinheiro, paraNumero } from '../../../utils/formatters';
import { QrCodeFicticio } from '../components/QrCodeFicticio';
import { ResumoCheckout } from '../components/ResumoCheckout';
import { montarPagamento, sugestoesDeTroco, validarPagamento } from '../validacao';

export default function PagamentoScreen() {
  const { tratarErro } = useAuth();
  const { resetar, navegar } = useNavigation();
  const { itensCarrinho, itensParaPedido, subtotal, checkout, limparCarrinho, atualizarCheckout } = useCart();
  const loja = useLoja();
  const [forma, setForma] = useState(null);
  const [tipoCartao, setTipoCartao] = useState('credito');
  const [bandeira, setBandeira] = useState(null);
  const [precisaTroco, setPrecisaTroco] = useState(null);
  const [trocoPara, setTrocoPara] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const taxa = checkout.tipo === 'entrega' ? loja?.taxaEntrega || 0 : 0;
  const total = subtotal + taxa;
  const valorTroco = paraNumero(trocoPara);

  async function finalizar() {
    const dadosPagamento = { forma, tipoCartao, bandeira, precisaTroco, valorTroco, total };
    const mensagem = validarPagamento(dadosPagamento);
    setErro(mensagem || '');
    if (mensagem) return;

    setEnviando(true);
    try {
      const pedido = await pedidosApi.criar({
        itens: itensParaPedido,
        guardanapo: checkout.guardanapo,
        observacao: checkout.observacao,
        tipo: checkout.tipo,
        endereco: checkout.endereco,
        pagamento: montarPagamento(dadosPagamento),
      });
      limparCarrinho();
      atualizarCheckout({ observacao: '' });
      resetar('Catalogo');
      navegar('Pedido', { id: pedido.id, novo: true });
    } catch (e) {
      const msg = tratarErro(e);
      setErro(msg);
      if (e.status === 409) Alert.alert('Item esgotado', msg);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Tela
      titulo="Pagamento"
      rodape={<Botao titulo={`Finalizar pedido • ${dinheiro(total)}`} onPress={finalizar} carregando={enviando} cor={cores.sucesso} />}
    >
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
          <ResumoCheckout itens={itensCarrinho} subtotal={subtotal} taxa={taxa} total={total} checkout={checkout} enderecoLoja={loja?.endereco} />

          <Text style={s.pergunta}>Como você vai pagar?</Text>
          <Opcao icone="💠" titulo="Pix" subtitulo="Pagamento instantâneo" selecionado={forma === 'pix'} onPress={() => setForma('pix')} />
          <Opcao
            icone="💳"
            titulo="Cartão"
            subtitulo={checkout.tipo === 'entrega' ? 'Na maquininha, na entrega' : 'Na maquininha, na retirada'}
            selecionado={forma === 'cartao'}
            onPress={() => setForma('cartao')}
          />
          <Opcao icone="💵" titulo="Dinheiro" subtitulo="Pagamento em espécie" selecionado={forma === 'dinheiro'} onPress={() => setForma('dinheiro')} />

          {forma === 'pix' ? (
            <Secao titulo="Pague com Pix" style={{ marginTop: 6 }}>
              <QrCodeFicticio texto={`pix-${total.toFixed(2)}`} />
              <Text style={s.rotulo}>Chave Pix</Text>
              <Text selectable style={s.codigo}>
                {loja?.chavePix}
              </Text>
              <Text style={s.rotulo}>Pix copia e cola</Text>
              <Text selectable style={s.codigo} numberOfLines={2}>
                {`00020126580014BR.GOV.BCB.PIX0136${(loja?.chavePix || '').replace(/\W/g, '')}5204000053039865406${total.toFixed(2)}5802BR`}
              </Text>
              <Text style={s.ficticio}>⚠️ Pagamento simulado para fins de demonstração.</Text>
            </Secao>
          ) : null}

          {forma === 'cartao' ? (
            <Secao titulo="Dados do cartão" style={{ marginTop: 6 }}>
              <View style={s.chips}>
                <Chip texto="Crédito" ativo={tipoCartao === 'credito'} onPress={() => setTipoCartao('credito')} />
                <Chip texto="Débito" ativo={tipoCartao === 'debito'} onPress={() => setTipoCartao('debito')} />
              </View>
              <Text style={s.rotulo}>Bandeira</Text>
              <View style={s.chips}>
                {BANDEIRAS_CARTAO.map((b) => (
                  <Chip key={b} texto={b} ativo={bandeira === b} onPress={() => setBandeira(b)} />
                ))}
              </View>
              <Text style={s.info}>O entregador levará a maquininha. 💳</Text>
            </Secao>
          ) : null}

          {forma === 'dinheiro' ? (
            <Secao titulo="Precisa de troco?" style={{ marginTop: 6 }}>
              <Opcao titulo="Não, vou pagar o valor exato" selecionado={precisaTroco === false} onPress={() => setPrecisaTroco(false)} />
              <Opcao titulo="Sim, preciso de troco" selecionado={precisaTroco === true} onPress={() => setPrecisaTroco(true)} />
              {precisaTroco ? (
                <>
                  <Campo rotulo="Troco para quanto?" placeholder="Ex.: 100" keyboardType="numeric" value={trocoPara} onChangeText={setTrocoPara} />
                  <View style={s.chips}>
                    {sugestoesDeTroco(total).map((v) => (
                      <Chip key={v} texto={dinheiro(v)} ativo={valorTroco === v} onPress={() => setTrocoPara(String(v))} />
                    ))}
                  </View>
                  {valorTroco > total ? <Text style={s.troco}>Seu troco será de {dinheiro(valorTroco - total)}</Text> : null}
                </>
              ) : null}
            </Secao>
          ) : null}

          <Erro texto={erro} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Tela>
  );
}

const s = StyleSheet.create({
  pergunta: { fontSize: 18, fontWeight: '800', color: cores.texto, marginBottom: 12, marginTop: 4 },
  rotulo: { fontSize: 13, fontWeight: '700', color: cores.textoSuave, marginTop: 12, marginBottom: 6 },
  codigo: { fontSize: 13, color: cores.texto, backgroundColor: cores.fundo, padding: 10, borderRadius: 8, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  ficticio: { fontSize: 12, color: cores.aviso, marginTop: 10, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  info: { fontSize: 13, color: cores.textoSuave, marginTop: 10, lineHeight: 20 },
  troco: { fontSize: 16, fontWeight: '800', color: cores.sucesso, marginTop: 4, marginBottom: 8 },
});
