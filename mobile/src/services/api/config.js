// Descobre o endereço do servidor (API)
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const PORTA_API = 3333;
export const PREFIXO_API = '/api';
export const TIMEOUT_MS = 8000;

/**
 * Ordem de prioridade:
 * 1. EXPO_PUBLIC_API_URL (definida no .env ou no build do APK)
 * 2. IP do PC que está rodando o "npx expo start" (celular com Expo Go no mesmo Wi-Fi)
 * 3. 10.0.2.2 no emulador Android (é o "localhost" do PC visto de dentro do emulador)
 */
export function urlAutomatica() {
  const definida = process.env.EXPO_PUBLIC_API_URL;
  if (definida) return definida.replace(/\/+$/, '');

  const hostUri = Constants.expoConfig?.hostUri || '';
  const ip = hostUri.split(':')[0];
  if (ip && ip !== 'localhost' && ip !== '127.0.0.1') return `http://${ip}:${PORTA_API}`;
  if (Platform.OS === 'android') return `http://10.0.2.2:${PORTA_API}`;
  return `http://localhost:${PORTA_API}`;
}

/** Aceita "192.168.0.10:3333" ou "http://..." e remove barras e /api do final */
export function normalizarUrl(url) {
  const limpa = String(url || '').trim().replace(/\/+$/, '').replace(/\/api$/, '');
  if (!limpa) return '';
  return /^https?:\/\//.test(limpa) ? limpa : `http://${limpa}`;
}
