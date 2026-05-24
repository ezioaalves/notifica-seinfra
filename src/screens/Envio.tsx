import { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, ActivityIndicator, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { useNotificacaoEmConstrucao } from '../contexts/NotificacaoEmConstrucaoContext';
import { enviarNotificacao, EnvioError } from '../services/notificacoes';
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
    try {
      const id = await enviarNotificacao({ categoria, fotos, descricao, audioUri, localizacao });
      resetar();
      navigation.replace('ConfirmacaoEnviada', { id });
    } catch (e) {
      // UsuarioBloqueado → silencioso (vai para fila no passo 15)
      // FalhaUpload / FalhaCriacaoDoc → fila offline (passo 15)
      if (e instanceof EnvioError) {
        resetar();
        navigation.replace('ConfirmacaoOffline');
      } else {
        resetar();
        navigation.replace('ConfirmacaoOffline');
      }
    } finally {
      setEnviando(false);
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
