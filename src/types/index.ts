import type { Timestamp } from 'firebase/firestore';

// Parâmetros de cada tela na stack de navegação
export type RootStackParamList = {
  TermoDeUso: undefined;
  Inicial: undefined;
  Camera: { categoria: Categoria; modoAdicionar?: boolean };
  Envio: undefined;       // dados via NotificacaoEmConstrucaoContext
  MaisFotos: undefined;   // dados via NotificacaoEmConstrucaoContext
  Descricao: undefined;
  ConfirmacaoEnviada: { id: number };
  ConfirmacaoOffline: undefined;
  NotificacoesRegistradas: undefined;
};

export type FotoComprimida = {
  uri: string;
  tamanhoBytes: number;
  dimensoes: { width: number; height: number };
};

export type Localizacao = {
  latitude: number;
  longitude: number;
  precisao: number;
};

export type GravacaoResultado = {
  uri: string;
  duracaoMs: number;
};

// Dados completos prontos para envio (categoria e localizacao garantidamente não-nulos)
export type NotificacaoEmConstrucao = {
  categoria: Categoria;
  fotos: FotoComprimida[];
  descricao: string;
  audioUri: string | null;
  localizacao: Localizacao;
};

export type Categoria = 'buraco' | 'iluminacao' | 'esgoto' | 'limpeza' | 'animais' | 'outros';

// String crua vinda do servidor (ADR-06). Único valor local: 'Aguardando envio'.
export type Status = string;

// Documento na coleção `notificacoes` do Firestore (arquitetura seção 3.1)
export type Notificacao = {
  id: number;
  uid: string;
  categoria: Categoria;
  descricao: string;
  audio_url?: string;
  fotos: string[];
  localizacao: { latitude: number; longitude: number };
  status: Status;
  criada_em: Timestamp;
  atualizada_em: Timestamp;
};

// Notificação em fila offline no AsyncStorage (arquitetura seção 5.4 + ADR-07)
// Mídia em base64 porque ainda não foi enviada ao Storage.
// ID é null até o envio ser confirmado.
export type NotificacaoLocal = {
  id: null;
  uid: string;
  categoria: Categoria;
  descricao: string;
  audio_base64?: string;
  fotos_base64: string[];
  localizacao: { latitude: number; longitude: number };
  status: 'Aguardando envio';
  criada_em: string; // ISO string — Timestamp não disponível offline
};
