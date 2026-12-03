import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Botao, Campo, Erro, Tela } from '../../../components/ui';
import { useAuth } from '../../../contexts';
import { authApi } from '../../../services/api';
import { cores } from '../../../theme';

export default function AdminLoginScreen() {
  const { entrar } = useAuth();
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function login() {
    setErro('');
    setEnviando(true);
    try {
      await entrar(await authApi.loginAdmin(usuario.trim(), senha));
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Tela titulo="Área da lanchonete" corTopo={cores.admin}>
      <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
        <Text style={s.icone}>🔐</Text>
        <Text style={s.titulo}>Painel do administrador</Text>
        <Text style={s.sub}>Gerencie o cardápio, marque itens esgotados e acompanhe os pedidos.</Text>
        <Campo rotulo="Usuário" value={usuario} onChangeText={setUsuario} autoCapitalize="none" placeholder="admin" />
        <Campo rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry placeholder="••••••" />
        <Erro texto={erro} />
        <Botao titulo="Entrar no painel" onPress={login} carregando={enviando} cor={cores.admin} />
      </ScrollView>
    </Tela>
  );
}

const s = StyleSheet.create({
  icone: { fontSize: 56, textAlign: 'center', marginTop: 12 },
  titulo: { fontSize: 22, fontWeight: '800', color: cores.texto, textAlign: 'center', marginTop: 8 },
  sub: { fontSize: 14, color: cores.textoSuave, textAlign: 'center', marginTop: 6, marginBottom: 24, lineHeight: 20 },
});
