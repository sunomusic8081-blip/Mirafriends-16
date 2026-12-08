# Deploy do MiraFriends SITE no Render

1. Envie o conteúdo deste ZIP para um repositório GitHub.
2. No Render, crie **New → Static Site** e conecte o repositório.
3. Configure Build Command `npm install && npm run build`.
4. Configure Publish Directory `dist`.
5. Adicione `VITE_API_URL=https://server-1-ef73.onrender.com` nas variáveis de ambiente do Static Site.
6. Em Redirects/Rewrites, adicione `/*` → `/index.html` com ação `Rewrite`.
7. Copie a origem exata do site (somente `https://seu-site.onrender.com`, sem caminho ou barra final) e inclua-a em `CORS_ORIGINS` no serviço do servidor. Separe várias origens por vírgula.

O frontend não usa `npm start`: é um site estático. O backend é outro serviço.


## Atualização MiraPersonalize, créditos e gravação de lives

Para esta atualização, publique também o backend no serviço Render já existente (`https://server-1-ef73.onrender.com`). A inicialização do servidor aplica `migration-008.sql` automaticamente, acrescentando o campo JSONB de créditos em `mf_admin_settings`. Não crie um serviço novo e não altere a URL da API. Depois de concluir o deploy, entre no MiraADM para editar os créditos da tela animada. A personalização individual é salva na conta por `/api/account/settings` e é sincronizada entre os dispositivos no próximo login/refresh.

A gravação de lives usa `MediaRecorder` e `HTMLCanvasElement.captureStream()` no navegador, salva um arquivo local e não envia a gravação para o servidor. Em caso de incompatibilidade, experimente a versão atual do Chrome/Edge ou outro navegador que suporte MediaRecorder e o codec selecionado.
