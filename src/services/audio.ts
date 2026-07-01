import { Audio } from 'expo-av';
import type { GravacaoResultado } from '../types';

let gravacaoAtiva: Audio.Recording | null = null;

export async function iniciarGravacao(): Promise<void> {
  const { granted } = await Audio.requestPermissionsAsync();
  if (!granted) throw new Error('permissao_negada');

  await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });

  const { recording } = await Audio.Recording.createAsync(
    Audio.RecordingOptionsPresets.HIGH_QUALITY,
  );
  gravacaoAtiva = recording;
}

export function gravacaoEstaAtiva(): boolean {
  return gravacaoAtiva !== null;
}

export async function pararGravacao(): Promise<GravacaoResultado | null> {
  if (!gravacaoAtiva) return null;

  const status = await gravacaoAtiva.stopAndUnloadAsync();
  const uri    = gravacaoAtiva.getURI() ?? '';
  gravacaoAtiva = null;

  return {
    uri,
    duracaoMs: status.durationMillis ?? 0,
  };
}
