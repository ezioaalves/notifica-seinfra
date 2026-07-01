import { useEffect, useRef, useState } from 'react';
import {
  View, Text, TextInput, Pressable,
  StyleSheet, Alert, Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Mic, Square } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { useNotificacaoEmConstrucao } from '../contexts/NotificacaoEmConstrucaoContext';
import { iniciarGravacao, pararGravacao, gravacaoEstaAtiva } from '../services/audio';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Descricao'>;

const LIMITE_TEXTO   = 500;
const LIMITE_AUDIO_S = 60;
const PLACEHOLDER    = 'Escreva mais detalhes sobre o problema...';

function formatarTempo(s: number): string {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function Descricao({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { descricao, audioUri, setDescricao, setAudio } = useNotificacaoEmConstrucao();

  const [texto, setTexto]       = useState(descricao);
  const [gravando, setGravando] = useState(false);
  const [segundos, setSegundos] = useState(0);

  const timerRef    = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoStopRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current)    clearInterval(timerRef.current);
      if (autoStopRef.current) clearTimeout(autoStopRef.current);
      if (gravacaoEstaAtiva()) pararGravacao().catch(() => {});
    };
  }, []);

  useEffect(() => {
    const unsub = navigation.addListener('beforeRemove', (e) => {
      if (!gravando) return;
      e.preventDefault();

      if (timerRef.current)    { clearInterval(timerRef.current);   timerRef.current    = null; }
      if (autoStopRef.current) { clearTimeout(autoStopRef.current); autoStopRef.current = null; }

      pararGravacao()
        .catch(() => {})
        .finally(() => {
          setGravando(false);
          setSegundos(0);
          Alert.alert(
            'Cancelar áudio?',
            'Se sair agora, o áudio gravado será apagado.',
            [
              { text: 'Voltar à gravação', style: 'cancel' },
              {
                text: 'Sim, cancelar',
                style: 'destructive',
                onPress: () => {
                  setAudio(null);
                  navigation.dispatch(e.data.action);
                },
              },
            ],
          );
        });
    });
    return unsub;
  }, [gravando, navigation]);

  async function encerrarGravacao() {
    if (timerRef.current)    { clearInterval(timerRef.current);   timerRef.current    = null; }
    if (autoStopRef.current) { clearTimeout(autoStopRef.current); autoStopRef.current = null; }
    setGravando(false);
    try {
      const resultado = await pararGravacao();
      if (resultado) setAudio(resultado.uri);
    } catch { /* ignore */ }
  }

  async function comecarGravacao() {
    try {
      await iniciarGravacao();
    } catch {
      Alert.alert(
        'Microfone bloqueado',
        'Permita o acesso ao microfone nas configurações do celular.',
        [
          { text: 'Agora não', style: 'cancel' },
          { text: 'Abrir configurações', onPress: () => Linking.openSettings() },
        ],
      );
      return;
    }
    setGravando(true);
    setSegundos(0);
    timerRef.current    = setInterval(() => setSegundos(s => s + 1), 1000);
    autoStopRef.current = setTimeout(encerrarGravacao, LIMITE_AUDIO_S * 1_000);
  }

  function handleBotaoAudio() {
    if (gravando) {
      encerrarGravacao();
      return;
    }
    if (audioUri) {
      Alert.alert(
        'Regravar áudio',
        'Isso vai apagar o áudio anterior. Quer continuar?',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Sim, gravar novo', onPress: comecarGravacao },
        ],
      );
      return;
    }
    Alert.alert(
      'Gravar áudio',
      'Você pode gravar um áudio de até 60 segundos descrevendo o problema.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Gravar', onPress: comecarGravacao },
      ],
    );
  }

  function handleOK() {
    setDescricao(texto.trim());
    navigation.goBack();
  }

  const labelAudio = gravando
    ? 'Parar'
    : audioUri ? 'Regravar' : 'Gravar';

  const labelAudioA11y = gravando
    ? `Parar gravação de áudio. Decorrido ${formatarTempo(segundos)}`
    : audioUri
      ? 'Regravar áudio. Áudio já gravado'
      : 'Gravar áudio. Até 60 segundos';

  return (
    <View style={styles.tela}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.voltar}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <Text style={styles.voltarTexto}>‹</Text>
        </Pressable>
        <Text style={styles.headerTitulo}>Adicionar descrição</Text>
      </View>

      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          value={texto}
          onChangeText={t => setTexto(t.slice(0, LIMITE_TEXTO))}
          placeholder={PLACEHOLDER}
          placeholderTextColor={theme.cores.textoSuave}
          multiline
          textAlignVertical="top"
          maxLength={LIMITE_TEXTO}
          accessibilityLabel="Descrição textual do problema"
          accessibilityHint={`Máximo de ${LIMITE_TEXTO} caracteres`}
        />
        <Text style={styles.contador}>{texto.length}/{LIMITE_TEXTO}</Text>
      </View>

      {(gravando || audioUri) && (
        <Text style={[styles.statusAudio, gravando && styles.statusGravando]}>
          {gravando ? `● Gravando...  ${formatarTempo(segundos)}` : '✓ Áudio gravado'}
        </Text>
      )}

      <View style={[styles.botoes, { paddingBottom: insets.bottom + theme.espacamento.xl }]}>
        <Pressable
          style={[styles.botaoAudio, gravando && styles.botaoAudioGravando]}
          onPress={handleBotaoAudio}
          accessibilityRole="button"
          accessibilityLabel={labelAudioA11y}
          accessibilityState={{ selected: gravando }}
        >
          {gravando
            ? <Square size={20} color={theme.cores.alerta} fill={theme.cores.alerta} />
            : <Mic size={20} color={theme.cores.primaria} />
          }
          <Text
            style={[styles.botaoAudioTexto, gravando && styles.botaoAudioTextoGravando]}
            numberOfLines={1}
          >
            {labelAudio}
          </Text>
        </Pressable>

        <Pressable
          style={styles.botaoOK}
          onPress={handleOK}
          accessibilityRole="button"
          accessibilityLabel="OK"
          accessibilityHint="Salva a descrição e volta para a tela de envio"
        >
          <Text style={styles.botaoOKTexto}>OK</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: theme.cores.fundo,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.cores.primaria,
    paddingHorizontal: theme.espacamento.md,
    paddingTop: theme.espacamento.xl,
    paddingBottom: theme.espacamento.md,
    gap: theme.espacamento.sm,
  },
  voltar: {
    padding: theme.espacamento.sm,
  },
  voltarTexto: {
    fontSize: 32,
    color: '#FFFFFF',
    lineHeight: 34,
  },
  headerTitulo: {
    fontSize: theme.fontes.subtitulo.size,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
  },
  inputWrapper: {
    flex: 1,
    margin: theme.espacamento.lg,
    borderWidth: 1,
    borderColor: theme.cores.borda,
    borderRadius: theme.raio.padrao,
    overflow: 'hidden',
  },
  input: {
    flex: 1,
    padding: theme.espacamento.md,
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.texto,
  },
  contador: {
    textAlign: 'right',
    paddingHorizontal: theme.espacamento.md,
    paddingBottom: theme.espacamento.sm,
    fontSize: theme.fontes.pequena.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
  },
  statusAudio: {
    marginHorizontal: theme.espacamento.lg,
    marginBottom: theme.espacamento.sm,
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.sucesso,
  },
  statusGravando: {
    color: theme.cores.alerta,
  },
  botoes: {
    flexDirection: 'row',
    padding: theme.espacamento.lg,
    gap: theme.espacamento.md,
    borderTopWidth: 1,
    borderTopColor: theme.cores.borda,
  },
  botaoAudio: {
    flex: 1,
    height: theme.alturas.botao,
    flexDirection: 'row',
    borderWidth: 2,
    borderColor: theme.cores.primaria,
    borderRadius: theme.raio.padrao,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.espacamento.sm,
    paddingHorizontal: theme.espacamento.sm,
  },
  botaoAudioGravando: {
    borderColor: theme.cores.alerta,
  },
  botaoAudioTexto: {
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_600SemiBold',
    color: theme.cores.primaria,
    flexShrink: 1,
  },
  botaoAudioTextoGravando: {
    color: theme.cores.alerta,
  },
  botaoOK: {
    flex: 1,
    height: theme.alturas.botao,
    backgroundColor: theme.cores.primaria,
    borderRadius: theme.raio.padrao,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoOKTexto: {
    color: '#FFFFFF',
    fontSize: theme.fontes.botao.size,
    fontWeight: theme.fontes.botao.weight,
    fontFamily: 'Inter_600SemiBold',
  },
});
