import { useRef } from 'react';
import { Pressable, Text, Animated, StyleSheet } from 'react-native';
import { theme } from '../theme';

type Props = {
  label: string;
  onPress: () => void;
  tamanho?: 'padrao' | 'grande';
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

export function BotaoPrimario({
  label,
  onPress,
  tamanho = 'padrao',
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
}: Props) {
  const escala = useRef(new Animated.Value(1)).current;
  const opacidade = useRef(new Animated.Value(1)).current;

  function animarPressIn() {
    Animated.parallel([
      Animated.timing(escala,    { toValue: 0.98, duration: 100, useNativeDriver: true }),
      Animated.timing(opacidade, { toValue: 0.7,  duration: 100, useNativeDriver: true }),
    ]).start();
  }

  function animarPressOut() {
    Animated.parallel([
      Animated.timing(escala,    { toValue: 1, duration: 100, useNativeDriver: true }),
      Animated.timing(opacidade, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
  }

  const altura = tamanho === 'grande' ? theme.alturas.botaoGrande : theme.alturas.botao;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={animarPressIn}
      onPressOut={animarPressOut}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
    >
      <Animated.View
        style={[
          styles.container,
          { height: altura, opacity: opacidade, transform: [{ scale: escala }] },
          disabled && styles.desabilitado,
        ]}
      >
        <Text style={styles.texto}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.cores.primaria,
    borderRadius: theme.raio.padrao,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.espacamento.lg,
  },
  texto: {
    color: '#FFFFFF',
    fontSize: theme.fontes.botao.size,
    fontWeight: theme.fontes.botao.weight,
    fontFamily: 'Inter_600SemiBold',
  },
  desabilitado: {
    backgroundColor: theme.cores.borda,
  },
});
