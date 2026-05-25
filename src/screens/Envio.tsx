import { useEffect, useRef, useState } from 'react';
import {
  View, Text, Image, Animated, ActivityIndicator,
  Pressable, StyleSheet, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, FileText, MapPin } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, Categoria } from '../types';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { useNotificacaoEmConstrucao } from '../contexts/NotificacaoEmConstrucaoContext';
import { enviarNotificacao } from '../services/notificacoes';
import { adicionarAFila, FilaCheiaError } from '../services/filaOffline';
import { useConectividade } from '../hooks/useConectividade';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Envio'>;

const NOME_CATEGORIA: Record<Categoria, string> = {
  buraco:     'Buraco',
  iluminacao: 'Iluminação',
  esgoto:     'Esgoto',
  limpeza:    'Limpeza',
  animais:    'Animais',
  outros:     'Outros',
};

// 5 oscilações de 8 dp em 400 ms (arquitetura seção 5.3)
function shake(anim: Animated.Value) {
  anim.setValue(0);
  Animated.sequence([
    Animated.timing(anim, { toValue:  8, duration: 40, useNativeDriver: true }),
    Animated.timing(anim, { toValue: -8, duration: 40, useNativeDriver: true }),
    Animated.timing(anim, { toValue:  8, duration: 40, useNativeDriver: true }),
    Animated.timing(anim, { toValue: -8, duration: 40, useNativeDriver: true }),
    Animated.timing(anim, { toValue:  8, duration: 40, useNativeDriver: true }),
    Animated.timing(anim, { toValue: -8, duration: 40, useNativeDriver: true }),
    Animated.timing(anim, { toValue:  8, duration: 40, useNativeDriver: true }),
    Animated.timing(anim, { toValue: -8, duration: 40, useNativeDriver: true }),
    Animated.timing(anim, { toValue:  8, duration: 40, useNativeDriver: true }),
    Animated.timing(anim, { toValue:  0, duration: 40, useNativeDriver: true }),
  ]).start();
}

export function Envio({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { categoria, fotos, descricao, audioUri, localizacao, resetar } =
    useNotificacaoEmConstrucao();

  const { online } = useConectividade();
  const shakeDescAnim                     = useRef(new Animated.Value(0)).current;
  const [erroDescricao, setErroDescricao] = useState(false);
  const [enviando, setEnviando]           = useState(false);

  useEffect(() => {
    if (descricao.trim() !== '' || audioUri !== null) setErroDescricao(false);
  }, [descricao, audioUri]);

  async function handleEnviar() {
    if (categoria === 'outros' && descricao.trim() === '' && audioUri === null) {
      shake(shakeDescAnim);
      setErroDescricao(true);
      return;
    }

    if (!categoria || !localizacao) return; // não deveria chegar aqui

    setEnviando(true);
    const dados = { categoria, fotos, descricao, audioUri, localizacao };

    if (online) {
      try {
        const id = await enviarNotificacao(dados);
        resetar();
        navigation.replace('ConfirmacaoEnviada', { id });
        return;
      } catch {
        // falha de rede ou Firebase — cai para a fila offline abaixo
      }
    }

    try {
      await adicionarAFila(dados);
      resetar();
      navigation.replace('ConfirmacaoOffline');
    } catch (e) {
      setEnviando(false);
      const filaCheia =
        e instanceof FilaCheiaError || (e as Error)?.name === 'FilaCheiaError';
      if (filaCheia) {
        Alert.alert(
          'Muitas notificações offline',
          'Você já enviou muitas notificações offline. Aguarde o envio da fila. Caso esteja tendo problemas, contate a SEINFRA.',
          [{ text: 'OK', onPress: () => navigation.reset({ index: 0, routes: [{ name: 'Inicial' }] }) }],
        );
      }
    }
  }

  const temDescricao = descricao.trim() !== '' || audioUri !== null;
  const corDescricao = erroDescricao ? theme.cores.alerta : theme.cores.primaria;

  return (
    <View style={styles.tela}>
      <View style={[styles.header, { paddingTop: insets.top + theme.espacamento.sm }]}>
        <Text style={styles.headerTitulo}>
          {categoria ? NOME_CATEGORIA[categoria] : ''}
        </Text>
      </View>

      <View style={[styles.conteudo, { paddingBottom: insets.bottom + theme.espacamento.md }]}>
        {fotos.length > 0 && (
          <View style={styles.thumbnail}>
            <Image
              source={{ uri: fotos[0].uri }}
              style={styles.thumbnailImagem}
              resizeMode="cover"
              accessible={false}
            />
            {fotos.length > 1 && (
              <View style={styles.thumbnailBadge}>
                <Text style={styles.thumbnailBadgeTexto}>{fotos.length}/3</Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.localizacaoContainer}>
          <MapPin size={18} color={theme.cores.textoSuave} />
          <Text style={styles.localizacaoTexto}>
            Localização capturada automaticamente
          </Text>
        </View>

        <View style={styles.opcoes}>
          <Pressable
            style={styles.opcaoCard}
            onPress={() => navigation.navigate('MaisFotos')}
            disabled={enviando}
            accessibilityRole="button"
            accessibilityLabel="Mais fotos"
            accessibilityHint="Abre a tela para adicionar ou remover fotos"
          >
            <Plus size={40} color={theme.cores.primaria} />
            <Text style={styles.opcaoTitulo}>Mais fotos</Text>
            <Text style={styles.opcaoDica}>(opcional)</Text>
          </Pressable>

          <Animated.View
            style={[styles.opcaoWrapper, { transform: [{ translateX: shakeDescAnim }] }]}
          >
            <Pressable
              style={[styles.opcaoCard, erroDescricao && styles.opcaoCardErro]}
              onPress={() => {
                setErroDescricao(false);
                navigation.navigate('Descricao');
              }}
              disabled={enviando}
              accessibilityRole="button"
              accessibilityLabel="Adicionar descrição"
              accessibilityHint="Abre a tela para escrever ou gravar uma descrição do problema"
            >
              <FileText size={40} color={corDescricao} />
              <Text style={[styles.opcaoTitulo, erroDescricao && styles.opcaoTituloErro]}>
                Descrição
              </Text>
              <Text style={[styles.opcaoDica, erroDescricao && styles.opcaoDicaErro]}>
                {erroDescricao ? 'OBRIGATÓRIA' : temDescricao ? '✓ preenchida' : '(opcional)'}
              </Text>
            </Pressable>
          </Animated.View>
        </View>

        {erroDescricao && (
          <Text style={styles.erroDescricao}>Descreva o problema</Text>
        )}

        <View style={styles.divisor} />

        {enviando ? (
          <View style={styles.botaoPlaceholder}>
            <ActivityIndicator color={theme.cores.primaria} size="large" />
          </View>
        ) : (
          <BotaoPrimario
            label="ENVIAR NOTIFICAÇÃO"
            onPress={handleEnviar}
            tamanho="grande"
            accessibilityHint="Envia a notificação para a prefeitura"
          />
        )}

        <Pressable
          onPress={() => {
            resetar();
            navigation.reset({ index: 0, routes: [{ name: 'Inicial' }] });
          }}
          disabled={enviando}
          style={styles.linkVoltar}
          accessibilityRole="button"
          accessibilityLabel="Voltar ao início"
          accessibilityHint="Descarta esta notificação e volta para a tela inicial"
          hitSlop={8}
        >
          <Text style={styles.linkVoltarTexto}>← Voltar ao início</Text>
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
    backgroundColor: theme.cores.primaria,
    paddingHorizontal: theme.espacamento.lg,
    paddingBottom: theme.espacamento.md,
    alignItems: 'center',
  },
  headerTitulo: {
    fontSize: theme.fontes.subtitulo.size,
    fontWeight: theme.fontes.subtitulo.weight,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
  },
  conteudo: {
    flex: 1,
    padding: theme.espacamento.lg,
    gap: theme.espacamento.md,
  },
  thumbnail: {
    flex: 1,
    width: '100%',
    minHeight: 180,
    borderRadius: theme.raio.padrao,
    backgroundColor: theme.cores.fundoSuave,
    overflow: 'hidden',
  },
  thumbnailImagem: {
    width: '100%',
    height: '100%',
  },
  thumbnailBadge: {
    position: 'absolute',
    bottom: theme.espacamento.sm,
    right: theme.espacamento.sm,
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: 12,
    paddingHorizontal: theme.espacamento.sm,
    paddingVertical: 2,
  },
  thumbnailBadgeTexto: {
    color: '#FFFFFF',
    fontSize: theme.fontes.pequena.size,
    fontFamily: 'Inter_600SemiBold',
  },
  localizacaoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.espacamento.sm,
  },
  localizacaoTexto: {
    fontSize: theme.fontes.pequena.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
  },
  opcoes: {
    flexDirection: 'row',
    gap: theme.espacamento.md,
  },
  opcaoWrapper: {
    flex: 1,
  },
  opcaoCard: {
    flex: 1,
    minHeight: 120,
    backgroundColor: theme.cores.fundoSuave,
    borderWidth: 1,
    borderColor: theme.cores.borda,
    borderRadius: theme.raio.padrao,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.espacamento.md,
    gap: theme.espacamento.xs,
  },
  opcaoCardErro: {
    borderColor: theme.cores.alerta,
    borderWidth: 2,
  },
  opcaoTitulo: {
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_600SemiBold',
    color: theme.cores.primaria,
  },
  opcaoTituloErro: {
    color: theme.cores.alerta,
    fontFamily: 'Inter_700Bold',
  },
  opcaoDica: {
    fontSize: theme.fontes.pequena.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
  },
  opcaoDicaErro: {
    color: theme.cores.alerta,
    fontFamily: 'Inter_600SemiBold',
  },
  erroDescricao: {
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.alerta,
    textAlign: 'center',
  },
  divisor: {
    height: 1,
    backgroundColor: theme.cores.borda,
    marginVertical: theme.espacamento.xs,
  },
  botaoPlaceholder: {
    height: theme.alturas.botaoGrande,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkVoltar: {
    alignSelf: 'center',
    paddingVertical: theme.espacamento.sm,
  },
  linkVoltarTexto: {
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
  },
});
