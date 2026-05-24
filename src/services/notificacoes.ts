import {
  doc, getDoc, setDoc, runTransaction, serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, auth, storage } from '../firebase';
import { salvarIdLocal } from '../utils/storage';
import type { NotificacaoEmConstrucao } from '../types';

// ─── Tipos de erro ────────────────────────────────────────────────────────────

export type ErroEnvio =
  | { tipo: 'UsuarioBloqueado' }
  | { tipo: 'FalhaUpload';      causa: unknown }
  | { tipo: 'FalhaCriacaoDoc';  causa: unknown };

export class EnvioError extends Error {
  constructor(public readonly erro: ErroEnvio) {
    super(erro.tipo);
    this.name = 'EnvioError';
  }
}

// ─── Helpers internos ─────────────────────────────────────────────────────────

async function uploadArquivo(uri: string, caminho: string): Promise<string> {
  const resposta = await fetch(uri);
  const blob = await resposta.blob();
  const arquivoRef = ref(storage, caminho);
  await uploadBytes(arquivoRef, blob);
  return getDownloadURL(arquivoRef);
}

async function obterProximoId(): Promise<number> {
  return runTransaction(db, async tx => {
    const contadorRef = doc(db, 'contador', 'global');
    const snap = await tx.get(contadorRef);
    const proximoId = snap.exists() ? (snap.data().proximo_id as number) : 1;
    tx.set(contadorRef, { proximo_id: proximoId + 1 });
    return proximoId;
  });
}

// ─── Função principal ─────────────────────────────────────────────────────────

export async function enviarNotificacao(
  dados: NotificacaoEmConstrucao,
): Promise<number> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new EnvioError({ tipo: 'FalhaCriacaoDoc', causa: 'sem autenticação' });

  // 1. Verificar bloqueio (silencioso — ADR em arquitetura seção 7.2)
  const bloqueadoSnap = await getDoc(doc(db, 'bloqueados', uid));
  if (bloqueadoSnap.exists()) {
    throw new EnvioError({ tipo: 'UsuarioBloqueado' });
  }

  // 2. Obter próximo ID via transação atômica
  const id = await obterProximoId();

  // 3. Upload das fotos comprimidas
  let fotosUrls: string[];
  try {
    fotosUrls = await Promise.all(
      dados.fotos.map((foto, i) =>
        uploadArquivo(foto.uri, `notificacoes/${id}/fotos/foto_${i + 1}.jpg`),
      ),
    );
  } catch (causa) {
    throw new EnvioError({ tipo: 'FalhaUpload', causa });
  }

  // 4. Upload do áudio (opcional)
  let audioUrl: string | undefined;
  if (dados.audioUri) {
    try {
      audioUrl = await uploadArquivo(dados.audioUri, `notificacoes/${id}/audio.m4a`);
    } catch (causa) {
      throw new EnvioError({ tipo: 'FalhaUpload', causa });
    }
  }

  // 5. Criar documento no Firestore
  try {
    await setDoc(doc(db, 'notificacoes', String(id)), {
      id,
      uid,
      categoria:    dados.categoria,
      descricao:    dados.descricao,
      fotos:        fotosUrls,
      localizacao: {
        latitude:  dados.localizacao.latitude,
        longitude: dados.localizacao.longitude,
      },
      status:       'Enviada',
      criada_em:    serverTimestamp(),
      atualizada_em: serverTimestamp(),
      ...(audioUrl !== undefined && { audio_url: audioUrl }),
    });
  } catch (causa) {
    throw new EnvioError({ tipo: 'FalhaCriacaoDoc', causa });
  }

  // 6. Salvar ID localmente para a tela de acompanhamento
  await salvarIdLocal(id);

  // 7. Retornar o ID para a UI exibir
  return id;
}
