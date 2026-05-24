import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE_TERMO = 'termo_aceito';
const CHAVE_IDS   = 'ids_notificacoes';

export async function obterTermoAceito(): Promise<boolean> {
  const valor = await AsyncStorage.getItem(CHAVE_TERMO);
  return valor === 'true';
}

export async function marcarTermoAceito(): Promise<void> {
  await AsyncStorage.setItem(CHAVE_TERMO, 'true');
}

export async function obterIdsLocais(): Promise<number[]> {
  const valor = await AsyncStorage.getItem(CHAVE_IDS);
  return valor ? (JSON.parse(valor) as number[]) : [];
}

export async function salvarIdLocal(id: number): Promise<void> {
  const ids = await obterIdsLocais();
  await AsyncStorage.setItem(CHAVE_IDS, JSON.stringify([...ids, id]));
}
