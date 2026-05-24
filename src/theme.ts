export const theme = {
  cores: {
    primaria:     '#1F4E78',
    primariaEscura: '#143753',
    alerta:       '#C62828',
    sucesso:      '#2E7D32',
    texto:        '#1A1A1A',
    textoSuave:   '#555555',
    fundo:        '#FFFFFF',
    fundoSuave:   '#F4F6F9',
    borda:        '#D0D5DB',
  },
  fontes: {
    titulo:    { size: 28, weight: '700' as const },
    subtitulo: { size: 22, weight: '600' as const },
    botao:     { size: 20, weight: '600' as const },
    corpo:     { size: 18, weight: '400' as const },
    pequena:   { size: 14, weight: '400' as const },
    id:        { size: 48, weight: '700' as const },
  },
  espacamento: {
    xs: 4, sm: 8, md: 16, lg: 24, xl: 32,
  },
  alturas: {
    botao: 56, botaoGrande: 72, cardCategoria: 104,
  },
  raio: {
    padrao: 12, grande: 20,
  },
} as const;

export type Theme = typeof theme;
