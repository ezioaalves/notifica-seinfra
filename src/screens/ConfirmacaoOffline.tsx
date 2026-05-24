import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'ConfirmacaoOffline'>;

const COR_PENDENTE        = '#E65100';
const COR_PENDENTE_FUNDO  = '#FFF3E0';

export function ConfirmacaoOffline({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + theme.espacamento.xl }]}>
      <Svg width={96} height={96} viewBox="0 0 96 96" accessible={false}>
        <Circle cx="48" cy="48" r="48" fill={COR_PENDENTE_FUNDO} />
        <Circle cx="48" cy="48" r="46" fill="none" stroke={COR_PENDENTE} strokeWidth="3" />
        {/* Face do relógio */}
        <Circle cx="48" cy="48" r="22" fill="none" stroke={COR_PENDENTE} strokeWidth="3" />
        {/* Ponteiro das horas (para cima) */}
        <Line
          x1="48" y1="48" x2="48" y2="33"
          stroke={COR_PENDENTE} strokeWidth="3" strokeLinecap="round"
        />
        {/* Ponteiro dos minutos (para a direita) */}
        <Line
          x1="48" y1="48" x2="59" y2="56"
          stroke={COR_PENDENTE} strokeWidth="3" strokeLinecap="round"
        />
      </Svg>

      <Text style={styles.titulo}>Notificação arquivada.</Text>

      <Text style={styles.subtitulo}>Sem internet no momento.</Text>

      <View style={styles.card}>
        <Text style={styles.cardTexto}>
          Será enviada à prefeitura assim que houver conexão.
        </Text>
        <Text style={styles.cardDica}>
          Você pode acompanhar na seção "Notificações registradas".
        </Text>
      </View>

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
  subtitulo: {
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: theme.cores.fundoSuave,
    borderWidth: 1,
    borderColor: theme.cores.borda,
    borderRadius: theme.raio.padrao,
    padding: theme.espacamento.lg,
    gap: theme.espacamento.sm,
  },
  cardTexto: {
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.texto,
    textAlign: 'center',
  },
  cardDica: {
    fontSize: theme.fontes.pequena.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
    textAlign: 'center',
  },
  botaoContainer: {
    width: '100%',
    marginTop: theme.espacamento.md,
  },
});
