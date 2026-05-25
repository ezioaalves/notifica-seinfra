import { useRef } from 'react';
import { Pressable, Text, Animated, StyleSheet } from 'react-native';
import {
  TriangleAlert,
  Lightbulb,
  WavesHorizontal,
  CircleQuestionMark,
} from 'lucide-react-native';
import { Broom, Horse } from 'phosphor-react-native';
import type { Categoria } from '../types';
import { theme } from '../theme';

const NOMES: Record<Categoria, string> = {
  buraco:     'Buraco',
  iluminacao: 'Iluminação',
  esgoto:     'Esgoto',
  limpeza:    'Limpeza',
  animais:    'Animais',
  outros:     'Outros',
};

const COR     = theme.cores.primaria;
const TAMANHO = 48;

function IconeCategoria({ categoria }: { categoria: Categoria }) {
  switch (categoria) {
    case 'buraco':     return <TriangleAlert      size={TAMANHO} color={COR} />;
    case 'iluminacao': return <Lightbulb          size={TAMANHO} color={COR} />;
    case 'esgoto':     return <WavesHorizontal    size={TAMANHO} color={COR} />;
    case 'limpeza':    return <Broom              size={TAMANHO} color={COR} />;
    case 'animais':    return <Horse              size={TAMANHO} color={COR} />;
    case 'outros':     return <CircleQuestionMark size={TAMANHO} color={COR} />;
  }
}

type Props = {
  categoria: Categoria;
  onPress: () => void;
};

export function CardCategoria({ categoria, onPress }: Props) {
  const escala    = useRef(new Animated.Value(1)).current;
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

  return (
    <Pressable
      onPress={onPress}
      onPressIn={animarPressIn}
      onPressOut={animarPressOut}
      accessibilityRole="button"
      accessibilityLabel={NOMES[categoria]}
      accessibilityHint="Toque para fotografar e enviar"
      style={styles.pressable}
    >
      <Animated.View
        style={[styles.card, { opacity: opacidade, transform: [{ scale: escala }] }]}
      >
        <IconeCategoria categoria={categoria} />
        <Text style={styles.nome}>{NOMES[categoria]}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
    minHeight: theme.alturas.cardCategoria,
  },
  card: {
    flex: 1,
    backgroundColor: theme.cores.fundoSuave,
    borderWidth: 1,
    borderColor: theme.cores.borda,
    borderRadius: theme.raio.padrao,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.espacamento.sm,
  },
  nome: {
    fontSize: theme.fontes.corpo.size,
    fontWeight: theme.fontes.subtitulo.weight,
    fontFamily: 'Inter_600SemiBold',
    color: theme.cores.texto,
  },
});
