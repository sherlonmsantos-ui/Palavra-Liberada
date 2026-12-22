# APK para Android (TWA)

O APK é um "Trusted Web Activity": abre https://palavra-liberada.vercel.app em tela cheia, sem barra do navegador, usando o Chrome do celular. O conteúdo vem sempre do site, então não precisa gerar APK novo a cada mudança no app. Só gere de novo ao mudar nome, ícones, cores ou o pacote.

- Pacote: `br.palavraliberada.app`
- Configuração: `android/twa-manifest.json` (Bubblewrap)
- Publicado em: `public/download/palavra-liberada.apk`
- Tela cheia depende de `public/.well-known/assetlinks.json`, com a impressão digital SHA-256 da chave de assinatura.

## Chave de assinatura
A chave (`palavra-liberada.keystore`) e a senha **não ficam no repositório**. Guarde uma cópia em lugar seguro: sem ela, o app instalado não aceita atualização (e a Play Store exige a mesma chave de envio).

## Gerar de novo
1. Instale Node, JDK 17 e o Android SDK (cmdline-tools). `npm i -g @bubblewrap/cli`.
2. Copie `twa-manifest.json` e a chave para uma pasta, aumente `appVersionCode` e `appVersionName`.
3. `bubblewrap update --manifest ./twa-manifest.json` e depois `bubblewrap build --skipPwaValidation`
   (senhas via `BUBBLEWRAP_KEYSTORE_PASSWORD` e `BUBBLEWRAP_KEY_PASSWORD`).
4. Copie `app-release-signed.apk` para `public/download/palavra-liberada.apk`.
5. Para a Play Store, envie o `app-release-bundle.aab`.
