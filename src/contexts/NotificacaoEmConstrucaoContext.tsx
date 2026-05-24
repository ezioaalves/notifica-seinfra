import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { Categoria, FotoComprimida } from '../types';

type Localizacao = { latitude: number; longitude: number };

type Estado = {
  categoria: Categoria | null;
  fotos: FotoComprimida[];
  descricao: string;
  localizacao: Localizacao | null;
};

type ContextValue = Estado & {
  setCategoria:   (c: Categoria)       => void;
  adicionarFoto:  (f: FotoComprimida)  => void;
  removerFoto:    (uri: string)        => void;
  setDescricao:   (d: string)          => void;
  setLocalizacao: (l: Localizacao)     => void;
  resetar:        ()                   => void;
};

const INICIAL: Estado = {
  categoria: null,
  fotos: [],
  descricao: '',
  localizacao: null,
};

const Ctx = createContext<ContextValue | null>(null);

export function NotificacaoEmConstrucaoProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>(INICIAL);

  const value: ContextValue = {
    ...estado,
    setCategoria:   (categoria)    => setEstado(e => ({ ...e, categoria })),
    adicionarFoto:  (foto)         => setEstado(e => ({ ...e, fotos: [...e.fotos, foto] })),
    removerFoto:    (uri)          => setEstado(e => ({ ...e, fotos: e.fotos.filter(f => f.uri !== uri) })),
    setDescricao:   (descricao)    => setEstado(e => ({ ...e, descricao })),
    setLocalizacao: (localizacao)  => setEstado(e => ({ ...e, localizacao })),
    resetar:        ()             => setEstado(INICIAL),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useNotificacaoEmConstrucao(): ContextValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useNotificacaoEmConstrucao: fora do provider');
  return ctx;
}
