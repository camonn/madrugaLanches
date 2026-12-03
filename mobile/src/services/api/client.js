// Cliente HTTP: única porta de saída do app para o servidor
import { storage } from '../storage';
import { normalizarUrl, PREFIXO_API, TIMEOUT_MS, urlAutomatica } from './config';

let baseUrl = urlAutomatica();
let token = null;

export class ApiError extends Error {
  constructor(mensagem, status) {
    super(mensagem);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const apiConfig = {
  getUrl: () => baseUrl,
  getUrlAutomatica: urlAutomatica,
  setToken: (t) => {
    token = t;
  },
  async carregarUrlSalva() {
    const salva = await storage.lerApiUrl();
    if (salva) baseUrl = salva;
    return baseUrl;
  },
  async setUrl(url) {
    const limpa = normalizarUrl(url);
    if (!limpa || limpa === urlAutomatica()) {
      baseUrl = urlAutomatica();
      await storage.apagarApiUrl();
    } else {
      baseUrl = limpa;
      await storage.salvarApiUrl(baseUrl);
    }
    return baseUrl;
  },
};

async function request(metodo, caminho, corpo) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let resposta;
  try {
    resposta = await fetch(baseUrl + PREFIXO_API + caminho, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: corpo ? JSON.stringify(corpo) : undefined,
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(`Não foi possível conectar ao servidor (${baseUrl}). Verifique se a API está rodando.`, 0);
  } finally {
    clearTimeout(timer);
  }
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new ApiError(dados.erro || `Erro ${resposta.status}`, resposta.status);
  return dados;
}

export const http = {
  get: (c) => request('GET', c),
  post: (c, b) => request('POST', c, b),
  put: (c, b) => request('PUT', c, b),
  patch: (c, b) => request('PATCH', c, b),
  del: (c) => request('DELETE', c),
};
