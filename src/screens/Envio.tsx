import { View, Text, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { useNotificacaoEmConstrucao } from '../contexts/NotificacaoEmConstrucaoContext';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Envio'>;

export function Envio({ navigation }: Props) {
  const { categoria, fotos } = useNotificacaoEmConstrucao();

  return (
    <View style={styles.container}>
      <Text style={styles.nome}>Envio</Text>
      <Text style={styles.param}>categoria: {categoria}</Text>
      <Text style={styles.param}>{fotos.length} foto(s)</Text>
      <BotaoPrimario
        label="Mais fotos"
        onPress={() => navigation.navigate('MaisFotos')}
      />
      <BotaoPrimario
        label="Adicionar descrição"
        onPress={() => navigation.navigate('Descricao')}
      />
      <BotaoPrimario
        label="[Enviar] → Confirmação enviada"
        onPress={() => navigation.navigate('ConfirmacaoEnviada', { id: 1 })}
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
});
