import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'ConfirmacaoEnviada'>;

export function ConfirmacaoEnviada({ navigation, route }: Props) {
  const { id } = route.params;
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + theme.espacamento.xl }]}>
      <Svg width={96} height={96} viewBox="0 0 96 96" accessible={false}>
        <Circle cx="48" cy="48" r="48" fill="#E8F3E8" />
        <Circle cx="48" cy="48" r="46" fill="none" stroke={theme.cores.sucesso} strokeWidth="3" />
        <Path
          d="M 30,48 L 43,61 L 66,38"
          fill="none"
          stroke={theme.cores.sucesso}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>

      <Text style={styles.titulo}>Notificação enviada!</Text>

      <Text style={styles.rotulo}>Seu número de protocolo:</Text>

      <View style={styles.card}>
        <Text style={styles.id}>{id}</Text>
      </View>

      <Text style={styles.instrucao}>
        Anote este número. Você pode usá-lo para acompanhar sua notificação aqui no app ou na SEINFRA.
      </Text>

      <View style={styles.botaoContainer}>
        <BotaoPrimario
          label="Voltar ao início"
          onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Inicial' }] })}
        />
      </View>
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
  titulo: {
    fontSize: theme.fontes.titulo.size,
    fontWeight: theme.fontes.titulo.weight,
    fontFamily: 'Inter_700Bold',
    color: theme.cores.texto,
    textAlign: 'center',
  },
  rotulo: {
    fontSize: theme.fontes.pequena.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
  },
  card: {
    width: '70%',
    backgroundColor: theme.cores.fundoSuave,
    borderWidth: 2,
    borderColor: theme.cores.primaria,
    borderRadius: theme.raio.grande,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.espacamento.lg,
  },
  id: {
    fontSize: theme.fontes.id.size,
    fontWeight: theme.fontes.id.weight,
    fontFamily: 'Inter_700Bold',
    color: theme.cores.primaria,
  },
  instrucao: {
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
    textAlign: 'center',
    lineHeight: 26,
  },
  botaoContainer: {
    width: '100%',
    marginTop: theme.espacamento.md,
  },
});
