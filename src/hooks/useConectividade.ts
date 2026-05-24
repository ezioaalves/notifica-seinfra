import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { processarFila } from '../services/filaOffline';

type Conectividade = { online: boolean; tipoConexao: string | null };

export function useConectividade(): Conectividade {
  const [online, setOnline] = useState(true);
  const [tipoConexao, setTipoConexao] = useState<string | null>(null);

  useEffect(() => {
    // Começa como false para que a primeira resposta "online" dispare processarFila
    let wasOnline = false;

    const unsubscribe = NetInfo.addEventListener(state => {
      const isOnline = state.isConnected === true && state.isInternetReachable !== false;
      if (isOnline && !wasOnline) {
        processarFila().catch(() => {}); // silencioso — falha tentará no próximo evento
      }
      wasOnline = isOnline;
      setOnline(isOnline);
      setTipoConexao(state.type ?? null);
    });

    return unsubscribe;
  }, []);

  return { online, tipoConexao };
}
