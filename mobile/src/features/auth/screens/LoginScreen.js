import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Botao, Campo, Erro } from '../../../components/ui';
import { useAuth, useNavigation } from '../../../contexts';
import { authApi } from '../../../services/api';
import { cores } from '../../../theme';
import { mascaraTelefone } from '../../../utils/formatters';
import { ConfigServidorModal } from '../components/ConfigServidorModal';

function validar(nome, telefone) {
  const erros = {};
  if (nome.trim().length < 2) erros.nome = 'Digite seu nome';
  if (telefone.replace(/\D/g, '').length < 10) erros.telefone = 'Digite um celular válido com DDD';
  return erros;
}

export default function LoginScreen() {
  const { entrar } = useAuth();
  const { navegar } = useNavigation();
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [configAberta, setConfigAberta] = useState(false);

  async function fazerLogin() {
    const e = validar(nome, telefone);
    setErros(e);
    setErroGeral('');
    if (Object.keys(e).length) return;

    setEnviando(true);
    try {
      await entrar(await authApi.login(nome.trim(), telefone));
    } catch (err) {
      setErroGeral(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: cores.primaria }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={s.cabecalho}>
            <Image source={require('../../../../assets/logo.png')} style={s.logo} accessibilityLabel="Logo Lanche da Madruga" />
            <Text style={s.nomeLoja}>Lanche da Madruga</Text>
            <Text style={s.slogan}>Bateu a fome? A gente tá aberto 🌙</Text>
          </View>

          <View style={s.cartao}>
            <Text style={s.titulo}>Entrar</Text>
            <Text style={s.sub}>Informe seu nome e celular para fazer o pedido</Text>

            <Campo rotulo="Nome" placeholder="Digite seu nome" value={nome} onChangeText={setNome} autoCapitalize="words" erro={erros.nome} />
            <Campo
              rotulo="Celular (WhatsApp)"
              placeholder="(83) 99999-9999"
              value={telefone}
              onChangeText={(t) => setTelefone(mascaraTelefone(t))}
              keyboardType="phone-pad"
              maxLength={15}
              erro={erros.telefone}
            />
            <Erro texto={erroGeral} />
            <Botao titulo="Ver cardápio" onPress={fazerLogin} carregando={enviando} style={{ marginTop: 4 }} />

            <Pressable onPress={() => navegar('AdminLogin')} style={s.linkAdmin}>
              <Text style={s.linkAdminTexto}>🔐 Sou da lanchonete (administrador)</Text>
            </Pressable>
            <Pressable onPress={() => setConfigAberta(true)} style={{ alignSelf: 'center', padding: 6 }}>
              <Text style={s.linkServidor}>⚙️ Configurar servidor</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <ConfigServidorModal visivel={configAberta} fechar={() => setConfigAberta(false)} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  cabecalho: { alignItems: 'center', paddingTop: 32, paddingBottom: 28 },
  logo: { width: 150, height: 150, borderRadius: 75, borderWidth: 4, borderColor: '#fff' },
  nomeLoja: { fontSize: 30, fontWeight: '900', color: '#fff', marginTop: 8 },
  slogan: { fontSize: 15, color: '#FFD9D9', marginTop: 4 },
  cartao: { flex: 1, backgroundColor: cores.fundo, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24 },
  titulo: { fontSize: 24, fontWeight: '800', color: cores.texto },
  sub: { fontSize: 14, color: cores.textoSuave, marginTop: 4, marginBottom: 20, lineHeight: 20 },
  linkAdmin: { marginTop: 24, padding: 12, alignItems: 'center', borderRadius: 12, backgroundColor: cores.adminClaro },
  linkAdminTexto: { color: cores.admin, fontWeight: '700', fontSize: 15 },
  linkServidor: { color: cores.textoSuave, fontSize: 13, marginTop: 10 },
});
