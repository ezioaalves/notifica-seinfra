import { useEffect, useRef, useState } from 'react';
import { View, Pressable, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { theme } from '../theme';
import { comprimirImagem } from '../services/imagem';
import { obterLocalizacao } from '../services/localizacao';
import { useNotificacaoEmConstrucao } from '../contexts/NotificacaoEmConstrucaoContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Camera'>;

export function Camera({ navigation, route }: Props) {
  const { categoria, modoAdicionar } = route.params;
  const insets                          = useSafeAreaInsets();
  const cameraRef                       = useRef<CameraView>(null);
  const [permissao, solicitarPermissao] = useCameraPermissions();
  const [capturando, setCapturando]     = useState(false);
  const { setCategoria, adicionarFoto, setLocalizacao, resetar } = useNotificacaoEmConstrucao();

  useEffect(() => {
    async function pedirPermissao() {
      const resultado = await solicitarPermissao();
      if (!resultado.granted) {
        Alert.alert(
          'Câmera bloqueada',
          'Permita o acesso à câmera nas configurações do celular.',
          [{ text: 'OK', onPress: () => navigation.goBack() }],
        );
      }
    }
    pedirPermissao();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function tirarFoto() {
    if (!cameraRef.current || capturando) return;
    setCapturando(true);
    try {
      const foto = await cameraRef.current.takePictureAsync({ quality: 1 });
      if (modoAdicionar) {
        // Localização já está no contexto; só comprime e adiciona
        const comprimida = await comprimirImagem(foto.uri);
        adicionarFoto(comprimida);
        navigation.goBack();
      } else {
        const [comprimida, localizacao] = await Promise.all([
          comprimirImagem(foto.uri),
          obterLocalizacao(),
        ]);
        if (localizacao === null) return; // alerta já foi mostrado pelo serviço
        resetar();
        setCategoria(categoria);
        adicionarFoto(comprimida);
        setLocalizacao(localizacao);
        navigation.replace('Envio');
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível tirar a foto. Tente novamente.');
    } finally {
      setCapturando(false);
    }
  }

  if (!permissao?.granted) {
    return <View style={styles.tela} />;
  }

  return (
    <View style={styles.tela}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back" />
      <View
        style={[
          styles.controles,
          { paddingBottom: insets.bottom + theme.espacamento.lg },
        ]}
      >
        <Pressable
          style={[styles.botaoCaptura, capturando && styles.desabilitado]}
          onPress={tirarFoto}
          disabled={capturando}
          accessibilityRole="button"
          accessibilityLabel="Tirar foto"
          accessibilityHint="Fotografa o problema para enviar à prefeitura"
        >
          {capturando
            ? <ActivityIndicator color={theme.cores.primaria} size="large" />
            : <View style={styles.botaoCapturaInterno} />
          }
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  controles: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: theme.espacamento.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  botaoCaptura: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  desabilitado: {
    opacity: 0.5,
  },
  botaoCapturaInterno: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: '#CCCCCC',
  },
});
