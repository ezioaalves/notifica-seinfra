import { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { useNotificacaoEmConstrucao } from '../contexts/NotificacaoEmConstrucaoContext';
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
  const { categoria, fotos, descricao, audioUri } = useNotificacaoEmConstrucao();
  const shakeDescAnim = useRef(new Animated.Value(0)).current;
  const [erroDescricao, setErroDescricao] = useState(false);

  // Limpa o erro assim que o usuário adicionar texto ou áudio
  useEffect(() => {
    if (descricao.trim() !== '' || audioUri !== null) setErroDescricao(false);
  }, [descricao, audioUri]);

  function handleEnviar() {
    if (categoria === 'outros' && descricao.trim() === '' && audioUri === null) {
      shake(shakeDescAnim);
      setErroDescricao(true);
      return;
    }
    navigation.navigate('ConfirmacaoEnviada', { id: 1 });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.nome}>Envio</Text>
      <Text style={styles.param}>categoria: {categoria}</Text>
      <Text style={styles.param}>{fotos.length} foto(s)</Text>

      <BotaoPrimario
        label="Mais fotos"
        onPress={() => navigation.navigate('MaisFotos')}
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
        />
      </Animated.View>
      {erroDescricao && (
        <Text style={styles.erroDescricao}>Descreva o problema</Text>
      )}

      <BotaoPrimario
        label="[Enviar] → Confirmação enviada"
        onPress={handleEnviar}
        tamanho="grande"
      />
      <BotaoPrimario
        label="[Enviar offline] → Confirmação offline"
        onPress={() => navigation.navigate('ConfirmacaoOffline')}
      />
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
