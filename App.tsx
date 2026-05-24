import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { signInAnonymously } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './src/firebase';

type TesteDoc = {
  mensagem: string;
  timestamp: number;
};

async function inicializarETestar(): Promise<string> {
  const credencial = await signInAnonymously(auth);
  const uid = credencial.user.uid;

  const ref = doc(db, 'teste', 'doc1');
  await setDoc(ref, { mensagem: 'passo 1 ok', timestamp: Date.now() } satisfies TesteDoc);

  const snap = await getDoc(ref);
  const dados = snap.data() as TesteDoc;

  return `UID: ${uid.slice(0, 8)}...\nFirestore: "${dados.mensagem}"`;
}

export default function App() {
  const [status, setStatus] = useState<string>('Conectando ao Firebase...');

  useEffect(() => {
    inicializarETestar()
      .then(setStatus)
      .catch((erro: unknown) => {
        const msg = erro instanceof Error ? erro.message : String(erro);
        setStatus(`Erro: ${msg}`);
      });
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Notifica SEINFRA</Text>
      <Text style={styles.resultado}>{status}</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  titulo: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  resultado: {
    fontSize: 14,
    textAlign: 'center',
    color: '#555',
    lineHeight: 22,
  },
});
