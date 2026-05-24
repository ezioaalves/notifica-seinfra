import * as Location from 'expo-location';
import { Alert, Linking } from 'react-native';
import type { Localizacao } from '../types';

export async function obterLocalizacao(): Promise<Localizacao | null> {
  const { status } = await Location.requestForegroundPermissionsAsync();

  if (status !== 'granted') {
    Alert.alert(
      'Localização necessária',
      'O app precisa saber onde está o problema para enviar a notificação. Abra as configurações e permita o acesso à localização.',
      [
        { text: 'Agora não', style: 'cancel' },
        { text: 'Abrir configurações', onPress: () => Linking.openSettings() },
      ],
    );
    return null;
  }

  const posicao = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });

  return {
    latitude: posicao.coords.latitude,
    longitude: posicao.coords.longitude,
    precisao: posicao.coords.accuracy ?? 0,
  };
}
