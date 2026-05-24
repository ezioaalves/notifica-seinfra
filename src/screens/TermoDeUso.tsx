import { View, Text, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'TermoDeUso'>;

export function TermoDeUso({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.nome}>TermoDeUso</Text>
      <BotaoPrimario
        label="Concordo e continuar"
        onPress={() => navigation.replace('Inicial')}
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
    gap: theme.espacamento.xl,
  },
  nome: {
    fontSize: theme.fontes.titulo.size,
    fontWeight: theme.fontes.titulo.weight,
    fontFamily: 'Inter_700Bold',
    color: theme.cores.primaria,
  },
});
