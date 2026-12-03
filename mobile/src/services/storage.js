// Tudo que o app guarda no celular (AsyncStorage) passa por aqui
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVES = {
  sessao: '@lanchedamadruga:sessao',
  apiUrl: '@lanchedamadruga:apiUrl',
  endereco: '@lanchedamadruga:endereco',
};

async function lerJson(chave) {
  try {
    return JSON.parse((await AsyncStorage.getItem(chave)) || 'null');
  } catch {
    return null;
  }
}

export const storage = {
  lerSessao: () => lerJson(CHAVES.sessao),
  salvarSessao: (sessao) => AsyncStorage.setItem(CHAVES.sessao, JSON.stringify(sessao)),
  apagarSessao: () => AsyncStorage.removeItem(CHAVES.sessao),

  lerApiUrl: () => AsyncStorage.getItem(CHAVES.apiUrl),
  salvarApiUrl: (url) => AsyncStorage.setItem(CHAVES.apiUrl, url),
  apagarApiUrl: () => AsyncStorage.removeItem(CHAVES.apiUrl),

  lerEndereco: () => lerJson(CHAVES.endereco),
  salvarEndereco: (endereco) => AsyncStorage.setItem(CHAVES.endereco, JSON.stringify(endereco)),
};
