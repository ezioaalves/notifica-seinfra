import { useCallback, useState } from 'react';
import {
  View, Text, FlatList, Modal, Pressable, TextInput,
  ActivityIndicator, StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getDoc, doc, type Timestamp } from 'firebase/firestore';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, Categoria, Notificacao } from '../types';
import { db } from '../firebase';
import { obterIdsLocais, salvarIdLocal } from '../utils/storage';
import { listarFila } from '../services/filaOffline';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificacoesRegistradas'>;

type ItemLista = {
  key: string;
  id: number | null;
  nomeCategoria: string;
  dataCriacao: string;
  status: string;
  offline: boolean;
};

// ─── Constantes ───────────────────────────────────────────────────────────────

const NOME_CATEGORIA: Record<Categoria, string> = {
  buraco:     'Buraco',
  iluminacao: 'Iluminação',
  esgoto:     'Esgoto',
  limpeza:    'Limpeza',
  animais:    'Animais',
  outros:     'Outros',
};

// Mapa tipado de status → cor do badge (ADR-06: status crus, desconhecidos usam padrão)
const COR_STATUS: Readonly<Record<string, string>> = {
  'Aguardando envio': '#E65100',
  'Em análise':       '#777777',
  'Em execução':      theme.cores.primaria,
  'Resolvida':        theme.cores.sucesso,
  'Não procede':      theme.cores.alerta,
};
const COR_STATUS_PADRAO = '#777777';

const COR_PENDENTE       = '#E65100';
const COR_PENDENTE_FUNDO = '#FFF3E0';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatarData(ts: Timestamp): string {
  const d = ts.toDate();
  const dia = String(d.getDate()).padStart(2, '0');
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  return `enviada em ${dia}/${mes}/${d.getFullYear()}`;
}

async function montarLista(): Promise<ItemLista[]> {
  const [fila, ids] = await Promise.all([listarFila(), obterIdsLocais()]);

  const itemsFila: ItemLista[] = fila.map((item, i) => ({
    key: `offline_${i}_${item.criada_em}`,
    id: null,
    nomeCategoria: NOME_CATEGORIA[item.categoria] ?? item.categoria,
    dataCriacao: 'arquivada localmente',
    status: 'Aguardando envio',
    offline: true,
  }));

  const itemsFirestore = await Promise.all(
    ids.map(async (id): Promise<ItemLista> => {
      try {
        const snap = await getDoc(doc(db, 'notificacoes', String(id)));
        if (snap.exists()) {
          const dados = snap.data() as Notificacao;
          return {
            key: `fs_${id}`,
            id,
            nomeCategoria: NOME_CATEGORIA[dados.categoria] ?? dados.categoria,
            dataCriacao: formatarData(dados.criada_em),
            status: dados.status,
            offline: false,
          };
        }
      } catch {
        // erro de rede ou permissão — exibe item com status de erro
      }
      return {
        key: `fs_${id}`,
        id,
        nomeCategoria: '—',
        dataCriacao: '—',
        status: 'Erro ao carregar',
        offline: false,
      };
    }),
  );

  // Mais recente primeiro
  const ordenados = [...itemsFirestore].sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
  return [...itemsFila, ...ordenados];
}

// ─── Card ─────────────────────────────────────────────────────────────────────

function CardNotificacao({ item }: { item: ItemLista }) {
  const cor = COR_STATUS[item.status] ?? COR_STATUS_PADRAO;
  return (
    <View style={[styles.card, item.offline && styles.cardOffline]}>
      <Text style={styles.cardTitulo}>
        {item.id !== null ? `#${item.id}` : '—'} — {item.nomeCategoria}
      </Text>
      <Text style={styles.cardData}>{item.dataCriacao}</Text>
      <View style={[styles.badge, { backgroundColor: cor }]}>
        <Text style={styles.badgeTexto}>{item.status}</Text>
      </View>
    </View>
  );
}

// ─── Tela ─────────────────────────────────────────────────────────────────────

export function NotificacoesRegistradas({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [itens, setItens]             = useState<ItemLista[]>([]);
  const [carregando, setCarregando]   = useState(true);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [idModal, setIdModal]         = useState('');
  const [erroModal, setErroModal]     = useState('');

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      void (async () => {
        setCarregando(true);
        const lista = await montarLista();
        if (ativo) { setItens(lista); setCarregando(false); }
      })();
      return () => { ativo = false; };
    }, []),
  );

  function abrirModal() {
    setIdModal('');
    setErroModal('');
    setModalVisivel(true);
  }

  async function confirmarModal() {
    const idNum = parseInt(idModal.trim(), 10);
    if (isNaN(idNum) || idNum <= 0) {
      setErroModal('Número inválido');
      return;
    }
    const existentes = await obterIdsLocais();
    if (existentes.includes(idNum)) {
      setErroModal('Esse ID já está na sua lista');
      return;
    }
    await salvarIdLocal(idNum);
    setModalVisivel(false);
    setCarregando(true);
    const lista = await montarLista();
    setItens(lista);
    setCarregando(false);
  }

  return (
    <View style={styles.container}>
      {/* Header azul */}
      <View style={[styles.header, { paddingTop: insets.top + theme.espacamento.sm }]}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.botaoVoltar}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          accessibilityHint="Volta para a tela anterior"
        >
          <Text style={styles.setaVoltar}>←</Text>
        </Pressable>
        <Text style={styles.headerTitulo}>Notificações registradas</Text>
      </View>

      {/* Lista */}
      {carregando ? (
        <View style={styles.centro}>
          <ActivityIndicator color={theme.cores.primaria} size="large" />
        </View>
      ) : (
        <FlatList
          data={itens}
          keyExtractor={item => item.key}
          contentContainerStyle={styles.lista}
          ListEmptyComponent={
            <Text style={styles.vazia}>Nenhuma notificação registrada.</Text>
          }
          renderItem={({ item }) => <CardNotificacao item={item} />}
        />
      )}

      {/* Botão fixo inferior */}
      <Pressable
        style={[styles.botaoBuscar, { marginBottom: insets.bottom + theme.espacamento.md }]}
        onPress={abrirModal}
        accessibilityRole="button"
        accessibilityLabel="Buscar por número de protocolo"
        accessibilityHint="Abre campo para adicionar um número manualmente"
      >
        <Text style={styles.botaoBuscarTexto}>+ Buscar por ID</Text>
      </Pressable>

      {/* Modal de busca manual */}
      <Modal
        visible={modalVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisivel(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitulo}>Buscar por ID</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Número de protocolo"
              placeholderTextColor={theme.cores.textoSuave}
              keyboardType="numeric"
              value={idModal}
              onChangeText={t => { setIdModal(t); setErroModal(''); }}
              autoFocus
              accessibilityLabel="Número de protocolo da notificação"
              accessibilityHint="Digite o número que foi exibido na tela de confirmação"
            />
            {erroModal !== '' && (
              <Text style={styles.modalErro}>{erroModal}</Text>
            )}
            <View style={styles.modalBotoes}>
              <Pressable
                onPress={() => setModalVisivel(false)}
                style={styles.modalCancelar}
                accessibilityRole="button"
                accessibilityLabel="Cancelar busca"
              >
                <Text style={styles.modalCancelarTexto}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={confirmarModal}
                style={styles.modalConfirmar}
                accessibilityRole="button"
                accessibilityLabel="Adicionar número à lista"
              >
                <Text style={styles.modalConfirmarTexto}>Adicionar</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

// ─── Estilos ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.cores.fundo,
  },

  // Header
  header: {
    backgroundColor: theme.cores.primaria,
    paddingBottom: theme.espacamento.md,
    paddingHorizontal: theme.espacamento.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  botaoVoltar: {
    marginRight: theme.espacamento.md,
    padding: theme.espacamento.sm,
  },
  setaVoltar: {
    color: '#FFFFFF',
    fontSize: theme.fontes.subtitulo.size,
  },
  headerTitulo: {
    color: '#FFFFFF',
    fontSize: theme.fontes.subtitulo.size,
    fontWeight: theme.fontes.subtitulo.weight,
    fontFamily: 'Inter_600SemiBold',
    flex: 1,
  },

  // Lista
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lista: {
    padding: theme.espacamento.md,
    gap: theme.espacamento.md,
    paddingBottom: theme.espacamento.xl,
  },
  vazia: {
    textAlign: 'center',
    color: theme.cores.textoSuave,
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
    marginTop: theme.espacamento.xl,
  },

  // Cards
  card: {
    backgroundColor: theme.cores.fundoSuave,
    borderWidth: 1,
    borderColor: theme.cores.borda,
    borderRadius: theme.raio.padrao,
    padding: theme.espacamento.md,
    gap: theme.espacamento.sm,
  },
  cardOffline: {
    backgroundColor: COR_PENDENTE_FUNDO,
    borderColor: COR_PENDENTE,
    borderWidth: 1.5,
  },
  cardTitulo: {
    fontSize: theme.fontes.corpo.size,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
    color: theme.cores.texto,
  },
  cardData: {
    fontSize: theme.fontes.pequena.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.espacamento.md,
    paddingVertical: theme.espacamento.xs,
    borderRadius: 10,
  },
  badgeTexto: {
    color: '#FFFFFF',
    fontSize: theme.fontes.pequena.size,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },

  // Botão Buscar por ID
  botaoBuscar: {
    marginHorizontal: theme.espacamento.md,
    marginTop: theme.espacamento.sm,
    height: theme.alturas.botao,
    borderWidth: 2,
    borderColor: theme.cores.primaria,
    borderRadius: theme.raio.padrao,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.cores.fundo,
  },
  botaoBuscarTexto: {
    color: theme.cores.primaria,
    fontSize: theme.fontes.botao.size,
    fontWeight: theme.fontes.botao.weight,
    fontFamily: 'Inter_600SemiBold',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.espacamento.lg,
  },
  modalCard: {
    width: '100%',
    backgroundColor: theme.cores.fundo,
    borderRadius: theme.raio.grande,
    padding: theme.espacamento.lg,
    gap: theme.espacamento.md,
  },
  modalTitulo: {
    fontSize: theme.fontes.subtitulo.size,
    fontWeight: theme.fontes.subtitulo.weight,
    fontFamily: 'Inter_600SemiBold',
    color: theme.cores.texto,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: theme.cores.borda,
    borderRadius: theme.raio.padrao,
    paddingHorizontal: theme.espacamento.md,
    height: theme.alturas.botao,
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.texto,
  },
  modalErro: {
    fontSize: theme.fontes.pequena.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.alerta,
  },
  modalBotoes: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: theme.espacamento.md,
    marginTop: theme.espacamento.sm,
  },
  modalCancelar: {
    height: theme.alturas.botao,
    paddingHorizontal: theme.espacamento.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelarTexto: {
    color: theme.cores.textoSuave,
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
  },
  modalConfirmar: {
    height: theme.alturas.botao,
    paddingHorizontal: theme.espacamento.lg,
    backgroundColor: theme.cores.primaria,
    borderRadius: theme.raio.padrao,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmarTexto: {
    color: '#FFFFFF',
    fontSize: theme.fontes.corpo.size,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});
