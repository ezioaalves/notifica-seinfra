import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { marcarTermoAceito } from '../utils/storage';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'TermoDeUso'>;

// Microcopy literal — docs/arquitetura.md seção 6.1
const PARAGRAFOS = [
  'Bem-vindo ao app de notificações da SEINFRA.',
  'Este aplicativo permite que você informe à prefeitura problemas como buracos, iluminação, esgoto, limpeza e animais soltos. Você precisa enviar pelo menos uma foto e a localização do problema.',
  'Você é responsável pelas fotos que envia. Evite fotografar pessoas identificáveis sem o consentimento delas.',
  'Não é necessário fazer cadastro. Suas notificações ficam registradas neste aparelho.',
];

export function TermoDeUso({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  async function aceitar() {
    await marcarTermoAceito();
    navigation.replace('Inicial');
  }

  return (
    <View style={styles.tela}>
      <ScrollView
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
      >
        {PARAGRAFOS.map((texto, i) => (
          <Text key={i} style={i === 0 ? styles.titulo : styles.paragrafo}>
            {texto}
          </Text>
        ))}
      </ScrollView>

      <View style={[styles.rodape, { paddingBottom: insets.bottom + theme.espacamento.xl }]}>
        <BotaoPrimario
          label="Concordo e continuar"
          onPress={aceitar}
          tamanho="grande"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: theme.cores.fundo,
  },
  conteudo: {
    padding: theme.espacamento.lg,
    paddingTop: theme.espacamento.xl * 2,
    paddingBottom: theme.espacamento.xl,
  },
  titulo: {
    fontSize: theme.fontes.subtitulo.size,
    fontWeight: theme.fontes.titulo.weight,
    fontFamily: 'Inter_700Bold',
    color: theme.cores.primaria,
    marginBottom: theme.espacamento.lg,
  },
  paragrafo: {
    fontSize: theme.fontes.corpo.size,
    fontWeight: theme.fontes.corpo.weight,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.texto,
    lineHeight: theme.fontes.corpo.size * 1.55,
    marginBottom: theme.espacamento.lg,
  },
  rodape: {
    padding: theme.espacamento.lg,
    borderTopWidth: 1,
    borderTopColor: theme.cores.borda,
    backgroundColor: theme.cores.fundo,
  },
});
