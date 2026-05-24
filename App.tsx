import { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { BotaoPrimario } from './src/components/BotaoPrimario';
import { theme } from './src/theme';

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={theme.cores.primaria} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Notifica SEINFRA</Text>
      <Text style={styles.subtitulo}>Teste de componentes — passo 2</Text>

      <View style={styles.secao}>
        <Text style={styles.legenda}>Botão padrão · 56 dp</Text>
        <BotaoPrimario label="Enviar notificação" onPress={() => {}} />
      </View>

      <View style={styles.secao}>
        <Text style={styles.legenda}>Botão grande · 72 dp</Text>
        <BotaoPrimario label="Enviar notificação" onPress={() => {}} tamanho="grande" />
      </View>

      <View style={styles.secao}>
        <Text style={styles.legenda}>Desabilitado</Text>
        <BotaoPrimario label="Botão desabilitado" onPress={() => {}} disabled />
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: theme.cores.fundo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: theme.cores.fundo,
    paddingHorizontal: theme.espacamento.lg,
    paddingTop: 64,
    gap: theme.espacamento.xl,
  },
  titulo: {
    fontSize: theme.fontes.titulo.size,
    fontWeight: theme.fontes.titulo.weight,
    fontFamily: 'Inter_700Bold',
    color: theme.cores.texto,
  },
  subtitulo: {
    fontSize: theme.fontes.pequena.size,
    fontWeight: theme.fontes.pequena.weight,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
    marginTop: -theme.espacamento.xl + theme.espacamento.sm,
  },
  secao: {
    gap: theme.espacamento.sm,
  },
  legenda: {
    fontSize: theme.fontes.pequena.size,
    fontFamily: 'Inter_400Regular',
    color: theme.cores.textoSuave,
  },
});
