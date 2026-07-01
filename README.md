# App de Notificações SEINFRA — Pau dos Ferros

Aplicativo móvel Android para notificação cidadã de problemas urbanos à Secretaria Municipal de Infraestrutura de Pau dos Ferros/RN. Desenvolvido como Trabalho de Conclusão de Curso.

## Visão geral

Permite ao cidadão notificar problemas urbanos por meio de foto, geolocalização automática e categorização. Sem cadastro, sem login, sem coleta de dados pessoais. Pensado para usuários com letramento digital heterogêneo.

### Funcionalidades

- 6 categorias de problema: buraco, iluminação, esgoto, limpeza, animais e outros
- Foto obrigatória (somente câmera ao vivo, sem galeria) com compressão automática para 300–500 KB
- Geolocalização automática
- Descrição opcional em texto (até 500 caracteres) ou áudio (até 60 segundos)
- Fila offline com envio automático ao restabelecer conexão
- Lista local de notificações registradas com acompanhamento de status
- Busca manual de notificação por número de protocolo
- Acessibilidade: navegação por TalkBack, *labels* e *hints* em português

## Stack

- React Native + Expo (SDK 54)
- TypeScript (strict mode)
- Firebase: Firestore, Storage, Authentication anônima
- AsyncStorage para fila offline e IDs locais
- `@react-native-community/netinfo` para detecção de conectividade
- `expo-camera`, `expo-image-manipulator`, `expo-location`, `expo-av`
- Ícones: `lucide-react-native` e `phosphor-react-native`
- Plataforma: Android (apenas)
- Licença: MIT

## Como rodar (desenvolvimento)

```bash
npm install
npx expo start
```

Escaneie o QR code com o app Expo Go no celular Android.

## Como gerar o APK (validação)

```bash
eas login
eas build -p android --profile preview
```

## Estrutura

```
.
├── App.tsx
├── index.ts
├── app.json
├── firebase.json
├── firestore.rules
├── storage.rules
├── tsconfig.json
├── assets/
└── src/
    ├── theme.ts
    ├── firebase.ts
    ├── types/
    ├── screens/
    │   ├── TermoDeUso.tsx
    │   ├── Inicial.tsx
    │   ├── Camera.tsx
    │   ├── Envio.tsx
    │   ├── MaisFotos.tsx
    │   ├── Descricao.tsx
    │   ├── ConfirmacaoEnviada.tsx
    │   ├── ConfirmacaoOffline.tsx
    │   └── NotificacoesRegistradas.tsx
    ├── components/
    ├── services/
    ├── hooks/
    ├── contexts/
    └── utils/
```

## Privacidade

Não há coleta de dados pessoais. A autenticação é anônima (UID gerado pelo Firebase) e a única informação geográfica enviada é a localização do problema reportado.

## Autoria

Trabalho de Conclusão de Curso — IFRN.
Autor: Ézio de Araújo Alves.
2025–2026.

## Licença

MIT. Ver `LICENSE`.
