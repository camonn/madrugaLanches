// Janela para trocar o endereço da API (útil se a detecção automática falhar)
import React, { useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Botao, Campo } from '../../../components/ui';
import { apiConfig, catalogoApi } from '../../../services/api';
import { cores } from '../../../theme';

export function ConfigServidorModal({ visivel, fechar }) {
  const [url, setUrl] = useState(apiConfig.getUrl());
  const [resultado, setResultado] = useState('');
  const [testando, setTestando] = useState(false);

  function aoAbrir() {
    setUrl(apiConfig.getUrl());
    setResultado('');
  }

  async function testar() {
    setTestando(true);
    setResultado('');
    const anterior = apiConfig.getUrl();
    await apiConfig.setUrl(url);
    try {
      await catalogoApi.saude();
      setResultado('✅ Conectado com sucesso!');
      setUrl(apiConfig.getUrl());
    } catch (e) {
      setResultado(`❌ ${e.message}`);
      await apiConfig.setUrl(anterior);
    } finally {
      setTestando(false);
    }
  }

  return (
    <Modal visible={visivel} transparent animationType="fade" onShow={aoAbrir} onRequestClose={fechar}>
      <View style={s.fundo}>
        <View style={s.caixa}>
          <Text style={s.titulo}>Servidor da API</Text>
          <Text style={s.sub}>
            Emulador: http://10.0.2.2:3333{'\n'}Celular: http://IP-DO-PC:3333{'\n'}Detectado: {apiConfig.getUrlAutomatica()}
          </Text>
          <Campo value={url} onChangeText={setUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" />
          {resultado ? <Text style={s.resultado}>{resultado}</Text> : null}
          <Botao titulo="Salvar e testar" onPress={testar} carregando={testando} />
          <Botao titulo="Fechar" variante="secundario" onPress={fechar} style={{ marginTop: 10 }} />
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  fundo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  caixa: { backgroundColor: cores.fundo, borderRadius: 20, padding: 20 },
  titulo: { fontSize: 22, fontWeight: '800', color: cores.texto },
  sub: { fontSize: 14, color: cores.textoSuave, marginTop: 4, marginBottom: 16, lineHeight: 20 },
  resultado: { marginBottom: 12, color: cores.texto },
});
