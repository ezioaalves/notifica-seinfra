import { View, Text, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { useNotificacaoEmConstrucao } from '../contexts/NotificacaoEmConstrucaoContext';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'MaisFotos'>;

export function MaisFotos({ navigation }: Props) {
  const { fotos } = useNotificacaoEmConstrucao();

  return (
    <View style={styles.container}>
      <Text style={styles.nome}>MaisFotos</Text>
      <Text style={styles.param}>{fotos.length} foto(s)</Text>
      <BotaoPrimario label="OK → volta para Envio" onPress={() => navigation.goBack()} />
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
  nome: {
    fontSize: theme.fontes.titulo.size,
    fontWeight: theme.fontes.titulo.weight,
    fontFamily: 'Inter_700Bold',
    color: theme.cores.primaria,
  },
  param: {
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
  },
});
