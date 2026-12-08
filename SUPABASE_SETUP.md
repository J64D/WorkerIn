# Configurar Supabase e pagamentos do WorkerIN

O app está preparado para Supabase Auth, Postgres e Storage. A API Node acessa o Supabase no servidor; a chave secreta nunca vai para o navegador. Sem as credenciais do projeto, `npm run dev` continua abrindo o modo de demonstração local.

## 1. Supabase

1. Crie um projeto no Supabase e abra **SQL Editor → New query**.
2. As migrações `supabase/migrations/20261111151158_workerin_core.sql` e `supabase/migrations/20261111151332_index_workerin_foreign_keys.sql` já foram aplicadas ao projeto WorkerIN criado para o app. Em um ambiente novo, aplique-as em ordem.
3. Em **Project Settings → API**, copie a URL do projeto, a publishable key e a secret key. A secret key é só para o servidor.
4. Copie `.env.example` para `.env` e preencha estas variáveis:

```dotenv
SUPABASE_URL=https://SEU-PROJETO.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
SUPABASE_MEDIA_BUCKET=workerin-media
AUTH_REDIRECT_URL=http://localhost:4173
JWT_SECRET=uma-chave-aleatoria-longa
SERVICE_TOKEN=outra-chave-aleatoria-longa
ALLOWED_ORIGINS=http://localhost:4173
```

   Projetos Supabase antigos podem usar `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` no lugar das chaves publishable/secret.
5. Em **Authentication → URL Configuration**, use `http://localhost:4173` como Site URL e inclua esse endereço nas Redirect URLs para confirmação de e-mail local. Em produção, configure o Site URL como `https://workerin.netlify.app/` e inclua `https://workerin.netlify.app/**` nas Redirect URLs. O backend usa `https://workerin.netlify.app` em `AUTH_REDIRECT_URL`.
6. Execute `npm run dev`. Com as três variáveis Supabase preenchidas, o app inicia no modo Supabase; sem elas, inicia no modo local de demonstração.

## 2. Mercado Pago Pro

O WorkerIN Pro cobra R$ 7 por mês via assinatura recorrente. O Mercado Pago não tem mensalidade fixa para começar a receber, mas desconta tarifas por pagamento aprovado; a tarifa efetiva depende do meio de pagamento e da conta. Não existe processamento de pagamentos reais sem essas tarifas.

1. Crie uma aplicação em **Suas integrações** no Mercado Pago e configure primeiro as credenciais de teste.
2. Adicione ao `.env`:

```dotenv
APP_BASE_URL=https://SEU-DOMINIO-PUBLICADO
MERCADOPAGO_ACCESS_TOKEN=APP_USR-...
MERCADOPAGO_WEBHOOK_SECRET=segredo-de-assinatura-do-webhook
```

3. Publique o app em HTTPS. O checkout recorrente requer `APP_BASE_URL` público e HTTPS para o retorno do cliente.
4. No painel da aplicação do Mercado Pago, cadastre o webhook `https://SEU-DOMINIO-PUBLICADO/api/payments/mercadopago/webhook`, habilite notificações de assinatura (`subscription_preapproval`) e copie o segredo de assinatura para `MERCADOPAGO_WEBHOOK_SECRET`.
5. Faça um pagamento de teste e confirme que o evento de assinatura chega ao endpoint. A conta só recebe os recursos Pro após a API verificar a assinatura do webhook e consultar o status diretamente no Mercado Pago.

As credenciais de produção devem substituir as de teste somente depois de validar o fluxo. Nunca coloque `SUPABASE_SECRET_KEY`, `SERVICE_TOKEN`, `MERCADOPAGO_ACCESS_TOKEN` ou o segredo do webhook em `app.js`, no HTML ou em um repositório público.

## Deploy no Netlify

O WorkerIN usa **Netlify Server** para hospedar no mesmo site a API Node, o cadastro/login, o chat WebSocket e a sinalização das lives. O projeto precisa usar Node 24 ou superior. O build instala as dependências do serviço e cria `dist/` para a interface estática.

1. Conecte o repositório `J64D/WorkerIn` ao site `workerin` no Netlify e mantenha o comando/pasta do `netlify.toml`. Deploy manual apenas de `dist/` publica os arquivos estáticos, mas não publica `netlify/server/index.mjs`.
2. Em **Environment variables**, configure para o ambiente de produção: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_MEDIA_BUCKET=workerin-media`, `APP_BASE_URL=https://workerin.netlify.app`, `AUTH_REDIRECT_URL=https://workerin.netlify.app` e `ALLOWED_ORIGINS=https://workerin.netlify.app`.
3. Mantenha a chave secreta somente como variável de runtime do Netlify, nunca no frontend. Como a chave anterior foi compartilhada no chat, rotacione-a no Supabase antes de cadastrá-la no Netlify.
4. No Supabase, **Authentication → URL Configuration**, use `https://workerin.netlify.app` como Site URL e mantenha `https://workerin.netlify.app/**` na lista Redirect URLs. Para desenvolvimento, mantenha também `http://localhost:4173` permitido.
5. Publique um deploy pelo vínculo Git ou pelo Netlify CLI. Após publicar, confirme que `/api/health/ready` responde `200`.

Netlify Server está em Early Access, disponível em planos baseados em créditos e Enterprise com créditos habilitados. No Early Access, o servidor escala a zero quando fica ocioso e volta quando recebe tráfego; os WebSockets se encerram quando a instância é reiniciada ou atinge o limite de duração, então o cliente deve reconectar.

### Verificação de cadastro e login

- O formulário cria perfis de freelancer ou empresa via `POST /api/auth/register`; exige senha com 10 ou mais caracteres e dados básicos completos. Freelancer precisa ter pelo menos 18 anos.
- Com confirmação de e-mail habilitada no Supabase, a pessoa recebe a mensagem de confirmação e depois entra pelo formulário do site via `POST /api/auth/login`.
- O frontend usa a mesma origem Netlify para chamar `/api`, chat e lives. O build no Netlify ignora `WORKERIN_API_BASE_URL` para não reutilizar um endereço antigo do Render.

## Limites do modo gratuito

O plano gratuito do Supabase serve para desenvolvimento e MVP e tem limites de banco, arquivos e uso; projetos gratuitos podem pausar após inatividade. O Mercado Pago não cobra mensalidade fixa pelo checkout, mas cobra a tarifa de cada transação aprovada. Hospedagem pública HTTPS do app também pode ter custo, conforme o provedor escolhido.

## Login com Google e GitHub

Os botões OAuth usam Supabase Auth. No painel do Supabase, abra **Authentication → Sign In / Providers** e habilite Google e/ou GitHub com o Client ID e Client Secret criados no respectivo provedor. Configure no Google/GitHub a URI de callback exibida pelo Supabase, no formato `https://<project-ref>.supabase.co/auth/v1/callback`. Em **Authentication → URL Configuration**, inclua as URLs do app usadas no retorno (por exemplo `https://workerin.netlify.app/**`, `https://workerin.vercel.app/**` e `http://localhost:4173/**`). O primeiro login social abre a etapa de dados do perfil; depois, o botão passa a entrar direto.

## Mercado Pago no backend WorkerIN (Render)

O checkout usa o serviço Node no Render. Em **Render → WorkerIn → Environment**, crie `MERCADOPAGO_ACCESS_TOKEN` e cole o Access Token privado da aplicação do Mercado Pago. Salve para disparar o redeploy. Não cole essa chave no site, no `app.js`, nem no GitHub. Para atualizar o estado da assinatura depois do pagamento, configure também `MERCADOPAGO_WEBHOOK_SECRET` e o webhook descrito acima.

Os uploads de foto e apresentação agora enviam o arquivo autenticado diretamente ao serviço e salvam o endereço no perfil. A prévia local aparece antes de enviar; no cadastro com confirmação de e-mail, os arquivos aguardam no navegador até o primeiro login nesse mesmo navegador.