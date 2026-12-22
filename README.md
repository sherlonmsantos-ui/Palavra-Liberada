# Palavra liberada

Estudo bíblico capítulo a capítulo, pensado para o celular: texto da Bíblia Livre, estudo base e notas versículo a versículo dos 1.189 capítulos, glossário e dicionário, mapas, pesquisa, plano de estudo, quiz, "Como você está?" e palavras de ânimo. Com login, o progresso de cada pessoa fica salvo na nuvem e aparece em qualquer aparelho.

Texto bíblico: Bíblia Livre (BLIVRE), licença CC BY 3.0 BR.

## Estrutura

| Pasta / arquivo | O que é |
|---|---|
| `src.html` | O app inteiro (HTML, CSS e JavaScript). O build injeta os dados e gera `public/index.html`. |
| `links.js` | Mapas, rotas das viagens de Paulo e contornos (Natural Earth). |
| `estudos/*.js` | Conteúdo dos estudos (base, notas, glossário, lugares, dicionário). Formato em `docs/conteudo.md`. |
| `data/` | Contagem de versículos por capítulo, códigos dos livros e marcos do texto. |
| `tools/build.cjs` | Monta `public/estudo/<livro>.json` e `public/index.html`, e confere esboços, notas e referências. |
| `public/` | O site publicado: `index.html`, `config.js`, `biblia/`, `estudo/`, `fotos/`. |
| `supabase/schema.sql` | Tabelas `perfis` e `progresso`, com segurança por usuário (RLS). |
| `vercel.json` | Build e pasta publicada na Vercel. |

Rodar localmente: `npm run dev` (gera o build e abre em http://localhost:5173).

## Login e progresso na nuvem (Supabase)

1. Crie um projeto em [supabase.com](https://supabase.com) (região São Paulo, se quiser).
2. Em **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e clique em **Run**. Pode rodar de novo sem problema.
3. Em **Authentication › URL Configuration**:
   - **Site URL**: o endereço do site na Vercel (ex.: `https://palavra-liberada.vercel.app`).
   - **Redirect URLs**: o mesmo endereço e `http://localhost:5173` para testes.
4. (Opcional) Login com Google: em **Authentication › Sign In / Providers › Google**, ative e informe o Client ID e o Secret do Google Cloud. Depois, em `public/config.js`, ponha `google: true`.
5. Pegue a **Project URL** e a chave **publishable** (ou **anon**) no botão **Connect** do painel ou em **Project Settings › API Keys**, e preencha `public/config.js`.
   - Essa chave é pública e pode ficar no site: quem protege os dados são as regras RLS do `schema.sql`.
   - **Nunca** coloque a chave `service_role` / secret no site ou no repositório.

6. **Envio de e-mails** (confirmação, link de acesso, nova senha): o envio padrão do Supabase só entrega para a equipe do projeto (2 por hora). Para o público, ligue um SMTP próprio em **Authentication › Emails › SMTP Settings**. Sem domínio próprio, dá para usar um Gmail do app com senha de app (`smtp.gmail.com`, porta 587). Modelos de e-mail em português: `supabase/emails/`.

Sem `config.js` preenchido o app funciona igual, mas sem login (progresso só no aparelho).

### Como funciona
- Contas: e-mail e senha, link por e-mail, "esqueci a senha" e, se ativado, Google.
- Cada pessoa só lê e grava a própria linha em `progresso` (RLS com `auth.uid()`).
- O progresso continua no aparelho (localStorage) e é sincronizado com a conta: capítulos lidos e favoritos são mesclados item a item (vale a mudança mais recente, inclusive remoções); plano, quiz, ânimo, sentimentos e tamanho das letras valem pela versão mais recente.
- Ao entrar pela primeira vez num aparelho, o que já estava salvo nele é somado ao da conta.

## Publicar na Vercel

1. Em [vercel.com/new](https://vercel.com/new), importe este repositório.
2. Framework: **Other**. O `vercel.json` já define o build (`npm run build`) e a pasta publicada (`public`).
3. Clique em **Deploy**. A cada push na branch principal, a Vercel publica de novo.
4. Copie o endereço gerado e use no passo 3 do Supabase.

## Pendências da versão final
- Notificações push com o app fechado (lembrete do plano, pergunta do sentimento, palavras de ânimo): precisam de service worker e de um servidor de push.
