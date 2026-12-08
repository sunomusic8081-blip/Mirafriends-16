# MiraFriends SITE

Frontend React + Vite, separado do backend e preparado para publicar como **Render Static Site**.

## Configuração do frontend

Copie `.env.example` para `.env` quando desenvolver localmente. `VITE_API_URL` aponta para a URL pública do backend em produção; em desenvolvimento, deixe-a vazia para usar o proxy local. Não coloque segredos nesse arquivo: todas as chaves privadas ficam no serviço do servidor.

## Desenvolvimento local

1. Instale Node.js 20 ou superior.
2. Execute `npm install`.
3. Inicie o backend local na porta `3000`.
4. Execute `npm run dev`.
5. Abra `http://localhost:5173`.

O proxy local envia `/api` e `/socket.io` para `http://localhost:3000`. Para outro endereço, defina `VITE_API_PROXY` no ambiente local.

## Render

Crie um serviço **Static Site** apontando para este projeto:

- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- Environment Variable: `VITE_API_URL=https://server-1-ef73.onrender.com`

A URL em `VITE_API_URL` deve ser a URL pública do MiraFriends Server, sem barra final. Depois, configure no servidor `CORS_ORIGINS` com a origem pública exata do site.

Adicione uma regra de rewrite no Render para SPA:

- Source: `/*`
- Destination: `/index.html`
- Action: `Rewrite`

## Identidade visual

O tema ativo é derivado do Miraculous selecionado no perfil. O modo escuro usa a cor forte do conjunto; o modo claro utiliza sua cor pastel. A seleção inicial apresenta o portador original, as imagens decorativas e a identidade visual do Miraculous escolhido. A interface mantém as telas existentes e aplica a cor própria de cada Miraculous; não existe uma etapa de transformação sobreposta.

A estrutura das telas segue as referências enviadas: feed vertical, Stories horizontais, navegação inferior no celular, perfil em grade, exploração visual de vídeos e área de conversas.

## MiraADM: primeira ativação

A conta normal precisa ser promovida a administradora uma única vez. No serviço do servidor do Render, configure `ADMIN_BOOTSTRAP_TOKEN` com um segredo próprio. Faça login no MiraFriends, toque sete vezes no título MiraFriends, abra “Primeira ativação de administrador” e informe esse token. Em seguida, crie sua senha exclusiva do MiraADM com pelo menos 10 caracteres. Depois da ativação, remova `ADMIN_BOOTSTRAP_TOKEN` das variáveis do Render. Para entrar novamente, faça login, toque sete vezes no título MiraFriends e informe a senha do MiraADM. A senha é definida pelo proprietário no primeiro acesso; não existe senha padrão neste frontend.

## Perfis oficiais gerenciados no MiraADM

No MiraADM, crie uma conta oficial com nome, username e biografia. Ela aparecerá na lista de contas oficiais, onde a equipe administradora pode selecionar **Entrar no perfil**. A sessão oficial permite usar as telas normais do MiraFriends para editar nome, biografia, foto e banner, além de publicar pelo feed. O botão **Voltar à minha conta** retorna à sessão administrativa original. Nos perfis públicos oficiais, as ações sociais são **Seguir** e **Mensagem**; quando o perfil oficial se chama Mirax, a conversa de mensagem é respondida pela IA local e o navegador pode ler a resposta em voz alta.

As etiquetas atribuídas pelo MiraADM são exibidas como distintivos no perfil público e no próprio perfil da conta. Depois de atribuir uma etiqueta, abra/atualize o perfil para carregar a informação atualizada.

## Conta sentimonstro

Uma conta sentimonstro é um perfil temporário vinculado à conta humana que possui o Miraculous do Pavão. O criador pode alternar entre os perfis e dispensar o sentimonstro. O perfil sentimonstro não possui senha nem login independente.

### Lives

A área **Ao vivo** permite iniciar transmissões com câmera, compartilhamento de tela ou apenas áudio. Inclui comentários, reações, convites de colaboração e gravação local da composição de áudio/vídeo recebida pelo navegador usando MediaRecorder. O arquivo é baixado no aparelho de quem iniciou a gravação; não é uma gravação na nuvem do servidor. A disponibilidade depende de HTTPS, permissões do navegador, codecs MediaRecorder e conectividade WebRTC; alguns navegadores móveis podem não oferecer os codecs necessários.

## Recursos que dependem de configuração externa

- Chamadas WebRTC exigem HTTPS e permissão de microfone/câmera. O projeto usa STUN público; para redes restritivas, configure TURN no backend.
- Mirax e Kwamis usam o mecanismo conversacional local do servidor, sem chave de provedor pago. O Mirax pode ler respostas com a voz disponibilizada pelo navegador; os Kwamis respondem por texto. A pesquisa em Wikis depende de conexão com a internet.
- Cadastro e login não exigem e-mail. A senha pode ser alterada nas configurações informando a senha atual; não há recuperação automática por e-mail.

## Login sem e-mail
O cadastro solicita nome de exibição, username e senha. O login aceita username ou MiraCode. Não há campo de e-mail ou fluxo de recuperação por e-mail; para trocar a senha, use Configurações enquanto ainda tem acesso à conta.

## Configuração do frontend
Copie `.env.example` para `.env` e defina `VITE_API_URL` com a URL pública do MiraFriends SERVER no Render. Não coloque tokens, chaves ou credenciais privadas do servidor neste arquivo.

### Reino dos Kwamis

Cada região permite registrar visitas e interações (examinar, ler registros, coletar, conversar e resolver enigmas). O histórico pessoal é carregado do backend e salvo no PostgreSQL. A disponibilidade depende da aplicação da migração `migration-003.sql` no servidor.


## MiraPersonalize — personalização da experiência

A área **Configurações → Personalização completa** reúne Mira Styles, layouts do feed, navegação, pacotes de ícones, animações, sons com volume por categoria, apresentação do perfil, estilos de conversa do MiraDM, widgets ordenáveis/redimensionáveis, coleções, Studio com até cinco configurações, notificações e acessibilidade. A tela de créditos é animada, usa uma trilha instrumental sintetizada localmente e pode ser pulada. As configurações ficam em `mf_users.preferences.miraPersonalize`, sincronizadas pela rota `/api/account/settings`; não modificam as cores, os fundos ou a identidade oficial do Miraculous.

Os créditos podem ser editados pelo MiraADM e são servidos publicamente pela rota `/api/public/credits`. A gravação de lives acontece no aparelho do usuário e não deve ser confundida com gravação no servidor.

O backend aplica automaticamente a migração incremental `migration-008.sql`, que adiciona o conteúdo editável dos créditos a `mf_admin_settings` sem apagar dados existentes.


## Mira Personalize 2.0 — integração visual

O frontend inclui agora os módulos `site-calendar.js`, `site-audio.js` e `site-seasonal.jsx`, integrados ao aplicativo React/Vite existente. As configurações de personalização continuam guardadas em `preferences.miraPersonalize` pelo endpoint de preferências da conta e também em `localStorage` como fallback local.

### Interfaces e navegação

As oito interfaces (Modern Glass, CyberTech, Minimal, Playful, Elegance, Holographic, Magazine e Compact) aplicam composições e tratamentos distintos aos componentes já existentes, sem mudar a paleta oficial do Miraculous. A navegação móvel usa cinco atalhos principais e um menu adicional para não comprimir todos os destinos na barra inferior. Os modos disponíveis são tradicional, flutuante, lateral, radial e minimalista. No modo lateral do celular, o menu inclui também os cinco destinos principais.

### Ícones e calendário

Os cinco pares de arte (ícones e Splash Screens) estão nos arquivos `asset-mira-icon-*.png` e `asset-mira-splash-*.jpg`. O calendário usa a data local do dispositivo, calcula a Páscoa gregoriana sem API externa e é atualizado na inicialização e quando a aba/aplicativo retorna ao primeiro plano. A regra de Natal/Ano Novo faz a troca em 25 de dezembro: Natal de 18 a 24/12; Ano Novo de 25/12 a 08/01. O aniversário fica ativo de 20/11 a 03/12.

### Sons personalizáveis

Os efeitos são sintetizados localmente pelo Web Audio API, sem baixar áudio externo. Há cinco pacotes (Mágico, Cyber, Suave, Divertido e Clássico), controles independentes de volume e estilo por categoria (Splash, navegação, interações, curtidas, mensagens e notificações), além do controle geral. O navegador pode bloquear áudio automático antes do primeiro gesto do usuário; na Splash Screen, o primeiro toque libera o som de abertura.

### Limitação do ícone instalado no Android

Este projeto usa React/Vite e PWA (`manifest.webmanifest`), sem projeto nativo Android/Capacitor/Cordova no pacote recebido. Por isso, a aplicação atualiza o favicon da aba e a prévia de ícones, mas não promete trocar automaticamente o ícone já instalado no launcher Android. Para essa troca real é necessário empacotar o app com suporte nativo a atividades/aliases e recursos de launcher do Android. A Splash Screen interna é controlada pelo React após o início da página; a tela nativa exibida antes de o WebView/PWA abrir permanece sob controle do sistema/empacotador.

### Verificações locais

Os testes independentes `node --test site-calendar.test.js site-audio.test.js` validam as janelas do calendário, o cálculo gregoriano e os pacotes/controles de som. O projeto precisa de `npm install` para executar `npm run build`; neste ambiente, a instalação de dependências não foi concluída por timeout de rede, então a compilação Vite não foi declarada como aprovada.


## Ícones alternativos no AppMint — Mira Personalize 2.0

O APK usa a ponte nativa documentada pelo AppMint (`WebToApk.getAvailableIcons`, `getAppIcon` e `setAppIcon`). Na etapa **App**, configure o ícone principal com `asset-mira-icon-standard.png` e adicione os quatro ícones alternativos usando exatamente estes nomes: `Natal`, `Pascoa`, `AnoNovo`, `Aniversario`. O calendário chama `setAppIcon('default')` para o ícone padrão e o nome correspondente para cada período comemorativo. Se um nome estiver ausente na compilação, a aplicação não finge a troca: registra que o ícone precisa ser cadastrado no AppMint.

Os nomes são sensíveis a maiúsculas/minúsculas; mantenha a grafia acima. A troca é executada na abertura do app e quando ele retorna ao primeiro plano. A prévia das imagens dentro do Mira Personalize não muda o launcher.


## Central de Notícias

A navegação inclui **Notícias**, com duas áreas integradas no mesmo lugar: **Canais de notícias** (canais da comunidade, seguidores e publicações) e **LadyBlog parceiro** (divulgação com imagens e link para `https://ladyblog.xyz/`). Os testes de integração do frontend podem ser executados com `npm test`. Consulte `INSTRUCOES_MiraFriends_Central_de_Noticias.md` para as etapas de publicação do frontend e do backend.
