import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Botao, Campo, Opcao, Secao, Tela } from '../../../components/ui';
import { useCart, useNavigation } from '../../../contexts';
import { useLoja } from '../../../hooks/useLoja';
import { storage } from '../../../services/storage';
import { cores } from '../../../theme';
import { dinheiro } from '../../../utils/formatters';
import { ENDERECO_VAZIO, validarEndereco } from '../validacao';

export default function EntregaScreen() {
  const { navegar } = useNavigation();
  const { checkout, atualizarCheckout } = useCart();
  const loja = useLoja();
  const [tipo, setTipo] = useState(checkout.tipo);
  const [endereco, setEndereco] = useState(checkout.endereco || ENDERECO_VAZIO);
  const [erros, setErros] = useState({});

  // Preenche com o último endereço usado
  useEffect(() => {
    if (checkout.endereco) return;
    storage.lerEndereco().then((salvo) => salvo && setEndereco({ ...ENDERECO_VAZIO, ...salvo }));
  }, [checkout.endereco]);

  const campo = (chave) => ({
    value: endereco[chave],
    onChangeText: (t) => setEndereco((e) => ({ ...e, [chave]: t })),
    erro: erros[chave],
  });

  async function continuar() {
    if (tipo === 'entrega') {
      const e = validarEndereco(endereco);
      setErros(e);
      if (Object.keys(e).length) return;
      await storage.salvarEndereco(endereco);
    }
    atualizarCheckout({ tipo, endereco: tipo === 'entrega' ? endereco : null });
    navegar('Pagamento');
  }

  return (
    <Tela titulo="Entrega ou retirada" rodape={<Botao titulo="Ir para pagamento" onPress={continuar} desabilitado={!tipo} />}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
          <Text style={s.pergunta}>Como você quer receber seu pedido?</Text>
          <Opcao
            icone="🛵"
            titulo="Delivery"
            subtitulo={loja ? `Taxa ${dinheiro(loja.taxaEntrega)} • ${loja.tempoEntrega}` : 'Receba em casa'}
            selecionado={tipo === 'entrega'}
            onPress={() => setTipo('entrega')}
          />
          <Opcao
            icone="🏪"
            titulo="Retirar no local"
            subtitulo={loja ? `Grátis • pronto em ${loja.tempoRetirada}` : 'Grátis'}
            selecionado={tipo === 'retirada'}
            onPress={() => setTipo('retirada')}
          />

          {tipo === 'retirada' && loja ? (
            <Secao titulo="📍 Endereço para retirada" style={{ marginTop: 8 }}>
              <Text style={s.lojaNome}>{loja.nome}</Text>
              <Text style={s.lojaInfo}>{loja.endereco}</Text>
              <Text style={s.lojaInfo}>{loja.horario}</Text>
              <View style={s.aviso}>
                <Text style={s.avisoTexto}>🔔 Avisaremos aqui no app quando seu lanche estiver pronto para retirada.</Text>
              </View>
            </Secao>
          ) : null}

          {tipo === 'entrega' ? (
            <Secao titulo="🏠 Endereço de entrega" style={{ marginTop: 8 }}>
              <Campo rotulo="Rua / Avenida *" placeholder="Ex.: Rua das Flores" {...campo('rua')} />
              <View style={{ flexDirection: 'row' }}>
                <Campo rotulo="Número *" placeholder="123" keyboardType="numeric" style={{ flex: 1, marginRight: 10 }} {...campo('numero')} />
                <Campo rotulo="CEP" placeholder="58340-000" keyboardType="numeric" maxLength={9} style={{ flex: 1.4 }} {...campo('cep')} />
              </View>
              <Campo rotulo="Bairro *" placeholder="Ex.: Centro" {...campo('bairro')} />
              <Campo rotulo="Complemento" placeholder="Apto, bloco, casa..." {...campo('complemento')} />
              <Campo rotulo="Ponto de referência" placeholder="Ex.: Em frente à farmácia" {...campo('referencia')} style={{ marginBottom: 0 }} />
            </Secao>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Tela>
  );
}

const s = StyleSheet.create({
  pergunta: { fontSize: 18, fontWeight: '800', color: cores.texto, marginBottom: 12 },
  lojaNome: { fontSize: 16, fontWeight: '700', color: cores.texto },
  lojaInfo: { fontSize: 14, color: cores.textoSuave, marginTop: 4 },
  aviso: { backgroundColor: cores.sucessoClaro, borderRadius: 10, padding: 12, marginTop: 12 },
  avisoTexto: { color: cores.sucesso, fontSize: 14, fontWeight: '600', lineHeight: 20 },
});
