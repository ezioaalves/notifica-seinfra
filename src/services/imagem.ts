import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { File } from 'expo-file-system';
import type { FotoComprimida } from '../types';

// Redimensiona para no máximo 1280px de largura e comprime para JPEG 70%.
// Alvo: 300–500 KB conforme ADR-04.
export async function comprimirImagem(uri: string): Promise<FotoComprimida> {
  const tamanhoOriginal = new File(uri).size;

  const resultado = await manipulateAsync(
    uri,
    [{ resize: { width: 1280 } }],
    { compress: 0.7, format: SaveFormat.JPEG },
  );

  const tamanhoComprimido = new File(resultado.uri).size;

  console.log(
    `[imagem] ${Math.round(tamanhoOriginal / 1024)} KB → ${Math.round(tamanhoComprimido / 1024)} KB` +
    ` (${resultado.width}×${resultado.height})`,
  );

  return {
    uri: resultado.uri,
    tamanhoBytes: tamanhoComprimido,
    dimensoes: { width: resultado.width, height: resultado.height },
  };
}
