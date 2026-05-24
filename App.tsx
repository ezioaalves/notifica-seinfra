import { useEffect, useState } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';

import type { RootStackParamList } from './src/types';
import { theme } from './src/theme';
import { obterTermoAceito } from './src/utils/storage';

import { TermoDeUso }              from './src/screens/TermoDeUso';
import { Inicial }                 from './src/screens/Inicial';
import { Camera }                  from './src/screens/Camera';
import { Envio }                   from './src/screens/Envio';
import { MaisFotos }               from './src/screens/MaisFotos';
import { Descricao }               from './src/screens/Descricao';
import { ConfirmacaoEnviada }      from './src/screens/ConfirmacaoEnviada';
import { ConfirmacaoOffline }      from './src/screens/ConfirmacaoOffline';
import { NotificacoesRegistradas } from './src/screens/NotificacoesRegistradas';
import { NotificacaoEmConstrucaoProvider } from './src/contexts/NotificacaoEmConstrucaoContext';

SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold });
  const [termoVerificado, setTermoVerificado] = useState(false);
  const [termoAceito, setTermoAceito]         = useState(false);

  useEffect(() => {
    obterTermoAceito()
      .then(aceito => {
        setTermoAceito(aceito);
        setTermoVerificado(true);
      })
      .catch(() => setTermoVerificado(true)); // em caso de erro, mostra o termo
  }, []);

  useEffect(() => {
    if (fontsLoaded && termoVerificado) SplashScreen.hideAsync();
  }, [fontsLoaded, termoVerificado]);

  if (!fontsLoaded || !termoVerificado) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={theme.cores.primaria} size="large" />
      </View>
    );
  }

  return (
    <NotificacaoEmConstrucaoProvider>
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={termoAceito ? 'Inicial' : 'TermoDeUso'}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="TermoDeUso"              component={TermoDeUso} />
        <Stack.Screen name="Inicial"                 component={Inicial} />
        <Stack.Screen name="Camera"                  component={Camera} />
        <Stack.Screen name="Envio"                   component={Envio} />
        <Stack.Screen name="MaisFotos"               component={MaisFotos} />
        <Stack.Screen name="Descricao"               component={Descricao} />
        <Stack.Screen name="ConfirmacaoEnviada"      component={ConfirmacaoEnviada} />
        <Stack.Screen name="ConfirmacaoOffline"      component={ConfirmacaoOffline} />
        <Stack.Screen name="NotificacoesRegistradas" component={NotificacoesRegistradas} />
      </Stack.Navigator>
    </NavigationContainer>
    </NotificacaoEmConstrucaoProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: theme.cores.fundo,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
