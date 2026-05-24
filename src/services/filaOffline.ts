import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  readAsStringAsync, writeAsStringAsync, deleteAsync, cacheDirectory, EncodingType,
} from 'expo-file-system/legacy';
import {
  doc, getDoc, setDoc, runTransaction, serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, auth, storage } from '../firebase';
import { salvarIdLocal } from '../utils/storage';
import type { NotificacaoEmConstrucao, NotificacaoLocal } from '../types';

const CHAVE_FILA = 'fila_offline';
const LIMITE_FILA = 10;

export class FilaCheiaError extends Error {
  constructor() {
    super('FilaCheia');
    this.name = 'FilaCheiaError';
  }
}

// ─── Leitura/escrita da fila ──────────────────────────────────────────────────

export async function listarFila(): Promise<NotificacaoLocal[]> {
  const valor = await AsyncStorage.getItem(CHAVE_FILA);
  return valor ? (JSON.parse(valor) as NotificacaoLocal[]) : [];
}

export async function adicionarAFila(dados: NotificacaoEmConstrucao): Promise<void> {
  const fila = await listarFila();
  if (fila.length >= LIMITE_FILA) throw new FilaCheiaError();

  const uid = auth.currentUser?.uid ?? '';

  const fotosBase64 = await Promise.all(
    dados.fotos.map(f => readAsStringAsync(f.uri, { encoding: EncodingType.Base64 })),
  );

  let audioBase64: string | undefined;
  if (dados.audioUri) {
    audioBase64 = await readAsStringAsync(dados.audioUri, { encoding: EncodingType.Base64 });
  }

  const item: NotificacaoLocal = {
    id: null,
    uid,
    categoria: dados.categoria,
    descricao: dados.descricao,
    fotos_base64: fotosBase64,
    localizacao: {
      latitude: dados.localizacao.latitude,
      longitude: dados.localizacao.longitude,
    },
    status: 'Aguardando envio',
    criada_em: new Date().toISOString(),
    ...(audioBase64 !== undefined && { audio_base64: audioBase64 }),
  };

  await AsyncStorage.setItem(CHAVE_FILA, JSON.stringify([...fila, item]));
}

// ─── Processamento da fila ────────────────────────────────────────────────────

async function obterProximoId(): Promise<number> {
  return runTransaction(db, async tx => {
    const contadorRef = doc(db, 'contador', 'global');
    const snap = await tx.get(contadorRef);
    const proximoId = snap.exists() ? (snap.data().proximo_id as number) : 1;
    tx.set(contadorRef, { proximo_id: proximoId + 1 });
    return proximoId;
  });
}

async function uploadBase64(base64: string, caminho: string, mimeType: string): Promise<string> {
  // fetch('data:...') não é suportado pelo React Native — escreve em arquivo
  // temporário e usa o padrão fetch(fileUri).blob() que funciona nativamente.
  const ext = mimeType === 'image/jpeg' ? '.jpg' : '.m4a';
  const tempUri = `${cacheDirectory ?? ''}temp_${Math.random().toString(36).slice(2)}${ext}`;
  await writeAsStringAsync(tempUri, base64, { encoding: EncodingType.Base64 });
  try {
    const resposta = await fetch(tempUri);
    const blob = await resposta.blob();
    const arquivoRef = ref(storage, caminho);
    await uploadBytes(arquivoRef, blob);
    return getDownloadURL(arquivoRef);
  } finally {
    deleteAsync(tempUri, { idempotent: true }).catch(() => {});
  }
}

async function enviarItem(item: NotificacaoLocal): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('sem autenticação');

  const bloqueadoSnap = await getDoc(doc(db, 'bloqueados', uid));
  // Throw mantém o item na fila para sempre (ADR-06: bloqueio silencioso)
  if (bloqueadoSnap.exists()) throw new Error('bloqueado');

  const id = await obterProximoId();

  const fotosUrls = await Promise.all(
    item.fotos_base64.map((b64, i) =>
      uploadBase64(b64, `notificacoes/${id}/fotos/foto_${i + 1}.jpg`, 'image/jpeg'),
    ),
  );

  let audioUrl: string | undefined;
  if (item.audio_base64) {
    audioUrl = await uploadBase64(
      item.audio_base64,
      `notificacoes/${id}/audio.m4a`,
      'audio/m4a',
    );
  }

  await setDoc(doc(db, 'notificacoes', String(id)), {
    id,
    uid,
    categoria:     item.categoria,
    descricao:     item.descricao,
    fotos:         fotosUrls,
    localizacao:   item.localizacao,
    status:        'Enviada',
    criada_em:     serverTimestamp(),
    atualizada_em: serverTimestamp(),
    ...(audioUrl !== undefined && { audio_url: audioUrl }),
  });

  await salvarIdLocal(id);
}

export async function processarFila(): Promise<void> {
  const fila = await listarFila();
  if (fila.length === 0) return;

  let indiceFalha = fila.length; // assume todos enviados

  for (let i = 0; i < fila.length; i++) {
    try {
      await enviarItem(fila[i]);
    } catch {
      indiceFalha = i;
      break;
    }
  }

  // Mantém apenas os itens não processados
  await AsyncStorage.setItem(CHAVE_FILA, JSON.stringify(fila.slice(indiceFalha)));
}
