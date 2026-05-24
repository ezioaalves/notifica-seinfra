import { View, Text, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Camera'>;

export function Camera({ navigation, route }: Props) {
  const { categoria } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.nome}>Camera</Text>
      <Text style={styles.param}>categoria: {categoria}</Text>
      <BotaoPrimario
        label="[Tirar foto] → Envio"
        onPress={() =>
          navigation.navigate('Envio', {
            categoria,
            fotoUri: 'placeholder://foto.jpg',
            localizacao: { latitude: -6.111, longitude: -38.208 },
          })
        }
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
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
  },
});
