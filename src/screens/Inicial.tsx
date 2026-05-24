import { View, Text, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Inicial'>;

export function Inicial({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.nome}>Inicial</Text>
      <BotaoPrimario
        label="Categoria: Buraco → Câmera"
        onPress={() => navigation.navigate('Camera', { categoria: 'buraco' })}
      />
      <BotaoPrimario
        label="Notificações registradas"
        onPress={() => navigation.navigate('NotificacoesRegistradas')}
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
  nome: {
    fontSize: theme.fontes.titulo.size,
    fontWeight: theme.fontes.titulo.weight,
    fontFamily: 'Inter_700Bold',
    color: theme.cores.primaria,
  },
});
