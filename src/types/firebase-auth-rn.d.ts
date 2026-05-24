import type { Persistence } from '@firebase/auth';

// firebase/auth não re-exporta getReactNativePersistence via seus tipos padrão
// (a função existe em runtime via Metro/react-native condition, mas o TypeScript
// resolve o campo "types" do package.json antes de "react-native").
// Esta augmentação expõe a assinatura sem suprimir erros com @ts-ignore.
declare module '@firebase/auth' {
  export interface ReactNativeAsyncStorage {
    setItem(key: string, value: string): Promise<void>;
    getItem(key: string): Promise<string | null>;
    removeItem(key: string): Promise<void>;
  }
  export function getReactNativePersistence(
    storage: ReactNativeAsyncStorage,
  ): Persistence;
}
