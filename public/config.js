// Configuração do Supabase (login e progresso na nuvem).
// Preencha com os dados de Supabase › Project Settings › API:
//   url: Project URL (https://xxxx.supabase.co)
//   key: chave "anon" ou "publishable" (é pública, pode ficar no site)
// NUNCA coloque aqui a chave service_role / secret.
// Com url ou key vazios, o app funciona normalmente, mas sem login (progresso só no aparelho).
window.PLC = {
  url: 'https://qvqchrhhpmxkjqxdxqdl.supabase.co',
  key: 'sb_publishable_xHnjTuGeBFkqpiRr6RThKw_v8aumio9',
  apk: 'download/palavra-liberada.apk', // APK para Android (gerado com Bubblewrap; ver android/LEIA-ME.md)
  google: false // true depois de ativar o provedor Google em Authentication › Sign In / Providers
};
