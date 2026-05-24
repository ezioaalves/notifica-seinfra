import { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { useNotificacaoEmConstrucao } from '../contexts/NotificacaoEmConstrucaoContext';
import { enviarNotificacao } from '../services/notificacoes';
import { adicionarAFila, FilaCheiaError } from '../services/filaOffline';
import { useConectividade } from '../hooks/useConectividade';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Envio'>;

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
  const { categoria, fotos, descricao, audioUri, localizacao, resetar } =
    useNotificacaoEmConstrucao();

  const { online } = useConectividade();
  const shakeDescAnim              = useRef(new Animated.Value(0)).current;
  const [erroDescricao, setErroDescricao] = useState(false);
  const [enviando, setEnviando]    = useState(false);

  // Limpa o erro assim que o usuário adicionar texto ou áudio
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

    // Tenta envio direto se há internet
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

    // Sem internet ou envio falhou: enfileirar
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

  return (
    <View style={styles.container}>
      <Text style={styles.nome}>Envio</Text>
      <Text style={styles.param}>categoria: {categoria}</Text>
      <Text style={styles.param}>{fotos.length} foto(s)</Text>

      <BotaoPrimario
        label="Mais fotos"
        onPress={() => navigation.navigate('MaisFotos')}
        disabled={enviando}
        accessibilityHint="Abre a tela para adicionar ou remover fotos"
      />

      <Animated.View
        style={[styles.larguraTotal, { transform: [{ translateX: shakeDescAnim }] }]}
      >
        <BotaoPrimario
          label="Adicionar descrição"
          onPress={() => {
            setErroDescricao(false);
            navigation.navigate('Descricao');
          }}
          disabled={enviando}
          accessibilityHint="Abre a tela para escrever ou gravar uma descrição do problema"
        />
      </Animated.View>
      {erroDescricao && (
        <Text style={styles.erroDescricao}>Descreva o problema</Text>
      )}

      {enviando
        ? <ActivityIndicator color={theme.cores.primaria} size="large" />
        : (
          <BotaoPrimario
            label="Enviar"
            onPress={handleEnviar}
            tamanho="grande"
            accessibilityHint="Envia a notificação para a prefeitura"
          />
        )
      }
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.cores.fundo,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.espacamento.lg,
    gap: theme.espacamento.md,
  },
  larguraTotal: {
    width: '100%',
  },
  nome: {
    fontSize: theme.fontes.titulo.size,
    fontWeight: theme.fontes.titulo.weight,
    fontFamily: 'Inter_700Bold',
    color: theme.cores.primaria,
  },
  param: {
    fontSize: theme.fontes.pequena.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
  },
  erroDescricao: {
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.alerta,
    alignSelf: 'flex-start',
  },
});
