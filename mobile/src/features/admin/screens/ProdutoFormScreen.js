// Cadastro e edição de item do cardápio
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Botao, Campo, Chip, Erro, Secao, Tela } from '../../../components/ui';
import { useAuth, useNavigation } from '../../../contexts';
import { adminApi } from '../../../services/api';
import { cores } from '../../../theme';
import { paraNumero } from '../../../utils/formatters';

export default function ProdutoFormScreen({ params }) {
  const { tratarErro } = useAuth();
  const { voltar } = useNavigation();
  const editando = params.produto;
  const categorias = params.categorias || [];

  const [nome, setNome] = useState(editando?.nome || '');
  const [descricao, setDescricao] = useState(editando?.descricao || '');
  const [preco, setPreco] = useState(editando ? editando.preco.toFixed(2).replace('.', ',') : '');
  const [categoriaId, setCategoriaId] = useState(editando?.categoria_id || categorias[0]?.id);
  const [imagem, setImagem] = useState(editando?.imagem || '');
  const [disponivel, setDisponivel] = useState(editando ? editando.disponivel : true);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    setErro('');
    const valor = paraNumero(preco);
    if (!nome.trim()) return setErro('Informe o nome do item.');
    if (valor <= 0) return setErro('Informe um preço válido (ex.: 19,90).');

    setSalvando(true);
    try {
      const dados = { nome: nome.trim(), descricao: descricao.trim(), preco: valor, categoria_id: categoriaId, imagem: imagem.trim() };
      const salvo = editando ? await adminApi.atualizarProduto(editando.id, dados) : await adminApi.criarProduto(dados);
      if (salvo.disponivel !== disponivel) await adminApi.definirDisponivel(salvo.id, disponivel);
      voltar();
    } catch (e) {
      setErro(tratarErro(e));
    } finally {
      setSalvando(false);
    }
  }

  function excluir() {
    Alert.alert('Excluir item', `Excluir "${editando.nome}" do cardápio?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminApi.excluirProduto(editando.id);
            voltar();
          } catch (e) {
            Alert.alert('Erro', tratarErro(e));
          }
        },
      },
    ]);
  }

  return (
    <Tela titulo={editando ? 'Editar item' : 'Novo item'} corTopo={cores.admin} rodape={<Botao titulo="Salvar" onPress={salvar} carregando={salvando} cor={cores.admin} />}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
          <Secao titulo="Categoria">
            <View style={s.chips}>
              {categorias.map((c) => (
                <Chip key={c.id} texto={`${c.icone} ${c.nome}`} ativo={categoriaId === c.id} onPress={() => setCategoriaId(c.id)} cor={cores.admin} />
              ))}
            </View>
          </Secao>
          <Secao titulo="Informações">
            <Campo rotulo="Nome *" placeholder="Ex.: X-Salada" value={nome} onChangeText={setNome} maxLength={80} />
            <Campo rotulo="Descrição" placeholder="Ingredientes, tamanho..." value={descricao} onChangeText={setDescricao} multiline />
            <Campo rotulo="Preço (R$) *" placeholder="19,90" keyboardType="decimal-pad" value={preco} onChangeText={setPreco} />
            <Campo
              rotulo="Link da foto (opcional)"
              placeholder="https://..."
              autoCapitalize="none"
              keyboardType="url"
              value={imagem}
              onChangeText={setImagem}
              style={{ marginBottom: 0 }}
            />
          </Secao>
          <Secao>
            <View style={s.linha}>
              <View style={{ flex: 1 }}>
                <Text style={s.rotulo}>Disponível para venda</Text>
                <Text style={s.sub}>Desligue quando o item esgotar</Text>
              </View>
              <Switch
                value={disponivel}
                onValueChange={setDisponivel}
                trackColor={{ true: '#8CE99A', false: '#FFC9C9' }}
                thumbColor={disponivel ? cores.sucesso : cores.perigo}
              />
            </View>
          </Secao>
          <Erro texto={erro} />
          {editando ? <Botao titulo="🗑 Excluir item" variante="secundario" cor={cores.perigo} onPress={excluir} /> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Tela>
  );
}

const s = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  linha: { flexDirection: 'row', alignItems: 'center' },
  rotulo: { fontSize: 15, fontWeight: '700', color: cores.texto },
  sub: { fontSize: 13, color: cores.textoSuave, marginTop: 2 },
});
