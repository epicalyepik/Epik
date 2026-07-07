import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Asiento, Cuenta } from '../types/accounting';

const CUENTAS_KEY = '@epik/cuentas';
const ASIENTOS_KEY = '@epik/asientos';

export function generarId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export async function cargarCuentas(): Promise<Cuenta[]> {
  const raw = await AsyncStorage.getItem(CUENTAS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function guardarCuentas(cuentas: Cuenta[]): Promise<void> {
  await AsyncStorage.setItem(CUENTAS_KEY, JSON.stringify(cuentas));
}

export async function cargarAsientos(): Promise<Asiento[]> {
  const raw = await AsyncStorage.getItem(ASIENTOS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function guardarAsientos(asientos: Asiento[]): Promise<void> {
  await AsyncStorage.setItem(ASIENTOS_KEY, JSON.stringify(asientos));
}
