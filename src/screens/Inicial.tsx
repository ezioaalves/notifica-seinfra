import { useRef } from 'react';
import { View, Text, Pressable, Animated, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, Categoria } from '../types';
import { CardCategoria } from '../components/CardCategoria';
import { theme } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Inicial'>;

const LINHAS: [Categoria, Categoria][] = [
  ['buraco',  'iluminacao'],
  ['esgoto',  'limpeza'],
  ['animais', 'outros'],
];

// Microcopy literal — docs/arquitetura.md seção 6.2
const RODAPE = 'Você é responsável pelas fotos que envia.';

export function Inicial({ navigation }: Props) {
  const insets       = useSafeAreaInsets();
  const escalaBtn    = useRef(new Animated.Value(1)).current;
  const opacidadeBtn = useRef(new Animated.Value(1)).current;

  function pressIn() {
    Animated.parallel([
      Animated.timing(escalaBtn,    { toValue: 0.98, duration: 100, useNativeDriver: true }),
      Animated.timing(opacidadeBtn, { toValue: 0.7,  duration: 100, useNativeDriver: true }),
    ]).start();
  }

  function pressOut() {
    Animated.parallel([
      Animated.timing(escalaBtn,    { toValue: 1, duration: 100, useNativeDriver: true }),
      Animated.timing(opacidadeBtn, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
  }

  return (
    <View style={styles.tela}>
      <StatusBar style="light" backgroundColor={theme.cores.primaria} />

      <View style={styles.header}>
        <Text style={styles.headerTitulo}>Notificar problema</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.conteudo, { paddingBottom: insets.bottom + theme.espacamento.xl }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.instrucao}>Toque na categoria do problema</Text>

        <View style={styles.grade}>
          {LINHAS.map((linha, i) => (
            <View key={i} style={styles.linha}>
              {linha.map(cat => (
                <CardCategoria
                  key={cat}
                  categoria={cat}
                  onPress={() => navigation.navigate('Camera', { categoria: cat })}
                />
              ))}
            </View>
          ))}
        </View>

        <View style={styles.separador} />

        <Pressable
          onPressIn={pressIn}
          onPressOut={pressOut}
          onPress={() => navigation.navigate('NotificacoesRegistradas')}
          accessibilityRole="button"
          accessibilityLabel="Notificações registradas"
          accessibilityHint="Toque para ver suas notificações enviadas"
        >
          <Animated.View
            style={[
              styles.botaoOutline,
              { opacity: opacidadeBtn, transform: [{ scale: escalaBtn }] },
            ]}
          >
            <Text style={styles.botaoOutlineTexto}>Notificações registradas</Text>
          </Animated.View>
        </Pressable>

        <Text style={styles.rodape}>{RODAPE}</Text>
      </ScrollView>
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
    fontWeight: theme.fontes.subtitulo.weight,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
  },
  conteudo: {
    padding: theme.espacamento.lg,
    gap: theme.espacamento.md,
  },
  instrucao: {
    fontSize: theme.fontes.corpo.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
    marginBottom: theme.espacamento.sm,
  },
  grade: {
    gap: 12,
  },
  linha: {
    flexDirection: 'row',
    gap: 12,
  },
  separador: {
    borderBottomWidth: 1,
    borderBottomColor: theme.cores.borda,
    marginVertical: theme.espacamento.sm,
  },
  botaoOutline: {
    height: theme.alturas.botao,
    borderWidth: 2,
    borderColor: theme.cores.primaria,
    borderRadius: theme.raio.padrao,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.cores.fundo,
  },
  botaoOutlineTexto: {
    fontSize: theme.fontes.botao.size,
    fontWeight: theme.fontes.botao.weight,
    fontFamily: 'Inter_600SemiBold',
    color: theme.cores.primaria,
  },
  rodape: {
    fontSize: theme.fontes.pequena.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
    textAlign: 'center',
    marginTop: theme.espacamento.sm,
  },
});
