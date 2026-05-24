import { View, Text, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'ConfirmacaoEnviada'>;

export function ConfirmacaoEnviada({ navigation, route }: Props) {
  const { id } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.nome}>ConfirmacaoEnviada</Text>
      <Text style={styles.id}>{id}</Text>
      <BotaoPrimario
        label="Voltar ao início"
        onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Inicial' }] })}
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
  id: {
    fontSize: theme.fontes.id.size,
    fontWeight: theme.fontes.id.weight,
    fontFamily: 'Inter_700Bold',
    color: theme.cores.texto,
  },
});
