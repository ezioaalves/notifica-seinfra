import { useRef } from 'react';
import { View, Text, Image, ScrollView, Pressable, Animated, StyleSheet, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { useNotificacaoEmConstrucao } from '../contexts/NotificacaoEmConstrucaoContext';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'MaisFotos'>;

const LIMITE_FOTOS = 3;
const CARD_W = 150;
const CARD_H = 200;

function shake(anim: Animated.Value) {
  anim.setValue(0);
  Animated.sequence([
    Animated.timing(anim, { toValue:  8, duration: 40, useNativeDriver: true }),
    Animated.timing(anim, { toValue: -8, duration: 40, useNativeDriver: true }),
    Animated.timing(anim, { toValue:  8, duration: 40, useNativeDriver: true }),
    Animated.timing(anim, { toValue: -8, duration: 40, useNativeDriver: true }),
    Animated.timing(anim, { toValue:  8, duration: 40, useNativeDriver: true }),
    Animated.timing(anim, { toValue:  0, duration: 40, useNativeDriver: true }),
  ]).start();
}

export function MaisFotos({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { fotos, categoria, removerFoto } = useNotificacaoEmConstrucao();
  const shakeMaisAnim = useRef(new Animated.Value(0)).current;

  function handleExcluir(uri: string) {
    Alert.alert(
      'Excluir foto',
      'Tem certeza que quer excluir esta foto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sim, excluir', style: 'destructive', onPress: () => removerFoto(uri) },
      ],
    );
  }

  function handleAdicionar() {
    navigation.navigate('Camera', { categoria: categoria!, modoAdicionar: true });
  }

  function handleOK() {
    if (fotos.length === 0) {
      Alert.alert('Nenhuma foto', 'Adicione pelo menos uma foto para continuar.');
      shake(shakeMaisAnim);
      return;
    }
    navigation.goBack();
  }

  return (
    <View style={styles.tela}>
      <View style={styles.header}>
        <Text style={styles.headerTitulo}>Suas fotos</Text>
      </View>

      <Text style={styles.instrucao}>Toque no × para excluir uma foto</Text>

      <ScrollView
        horizontal
        contentContainerStyle={styles.carrossel}
        showsHorizontalScrollIndicator={false}
      >
        {fotos.map((foto, index) => (
          <View key={foto.uri} style={styles.card}>
            <Image
              source={{ uri: foto.uri }}
              style={styles.imagem}
              resizeMode="cover"
              accessible={false}
            />
            <Pressable
              style={styles.botaoExcluir}
              onPress={() => handleExcluir(foto.uri)}
              accessibilityRole="button"
              accessibilityLabel={`Excluir foto ${index + 1}`}
              accessibilityHint="Abre confirmação antes de excluir"
              hitSlop={8}
            >
              <Text style={styles.botaoExcluirTexto}>×</Text>
            </Pressable>
          </View>
        ))}

        {fotos.length < LIMITE_FOTOS && (
          <Animated.View style={{ transform: [{ translateX: shakeMaisAnim }] }}>
            <Pressable
              style={styles.cardAdicionar}
              onPress={handleAdicionar}
              accessibilityRole="button"
              accessibilityLabel="Adicionar foto"
              accessibilityHint="Abre a câmera para tirar uma nova foto"
            >
              <Text style={styles.cardAdicionarMais}>+</Text>
              <Text style={styles.cardAdicionarLabel}>adicionar</Text>
            </Pressable>
          </Animated.View>
        )}
      </ScrollView>

      <Text style={styles.contador}>{fotos.length} de {LIMITE_FOTOS} fotos</Text>

      <View style={[styles.rodape, { paddingBottom: insets.bottom + theme.espacamento.xl }]}>
        <BotaoPrimario label="OK" onPress={handleOK} tamanho="grande" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: theme.cores.fundo,
  },
  header: {
    backgroundColor: theme.cores.primaria,
    paddingHorizontal: theme.espacamento.lg,
    paddingTop: theme.espacamento.xl,
    paddingBottom: theme.espacamento.md,
  },
  headerTitulo: {
    fontSize: theme.fontes.subtitulo.size,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
  },
  instrucao: {
    fontSize: theme.fontes.pequena.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
    textAlign: 'center',
    marginTop: theme.espacamento.lg,
    marginBottom: theme.espacamento.md,
  },
  carrossel: {
    paddingHorizontal: theme.espacamento.lg,
    paddingVertical: theme.espacamento.sm,
    gap: 12,
    alignItems: 'flex-start',
  },
  card: {
    width: CARD_W,
    height: CARD_H,
  },
  imagem: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: theme.raio.padrao,
  },
  botaoExcluir: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.cores.alerta,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoExcluirTexto: {
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 20,
    fontFamily: 'Inter_700Bold',
  },
  cardAdicionar: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: theme.raio.padrao,
    borderWidth: 2,
    borderColor: theme.cores.primaria,
    borderStyle: 'dashed',
    backgroundColor: theme.cores.fundoSuave,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  cardAdicionarMais: {
    fontSize: 48,
    color: theme.cores.primaria,
    lineHeight: 52,
    fontFamily: 'Inter_400Regular',
  },
  cardAdicionarLabel: {
    fontSize: theme.fontes.pequena.size,
    fontFamily: 'Inter_600SemiBold',
    color: theme.cores.primaria,
  },
  contador: {
    textAlign: 'center',
    marginTop: theme.espacamento.lg,
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
  },
  rodape: {
    marginTop: 'auto',
    padding: theme.espacamento.lg,
    borderTopWidth: 1,
    borderTopColor: theme.cores.borda,
  },
});
