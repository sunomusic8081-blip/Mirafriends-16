# MiraFriends — configuração de notificações AppMint Push

## O que o código já prepara

- Detecta a ponte nativa AppMint e consulta o estado da permissão Android.
- Adiciona em **Mira Personalize → Mira Notifications** os controles para pedir permissão, abrir as configurações Android e enviar uma notificação de teste local.
- Registra o ID da conta conectada com `AppMint.setPushUser(user.id)` e limpa esse vínculo ao sair.
- Lê a caixa de entrada nativa do AppMint Push na página **Notificações** e permite marcar os avisos como lidos.
- Continua funcionando sem erro no navegador/PWA: a parte nativa apenas informa que não está disponível.

## Configurar a tela do AppMint mostrada no print

1. Deixe **AppMint Push ligado** e **OneSignal desligado**. São alternativas; não ligue os dois ao mesmo tempo.
2. A opção **Som de notificação** é opcional. Se quiser um som próprio, escolha um arquivo MP3, OGG, WAV, M4A, AAC, FLAC ou Opus compatível com os limites indicados pelo próprio AppMint. Se não escolher, use o som padrão do Android.
3. Antes de baixar o `google-services.json`, confirme o **nome do pacote Android** no passo 1 do assistente AppMint. Ele precisa ser exatamente o mesmo no Firebase.
4. Abra o Firebase Console e crie um projeto (ou use um projeto existente). Dentro dele, adicione um aplicativo **Android** com o nome do pacote copiado do AppMint.
5. Registre o app e baixe `google-services.json`. Não é necessário adicionar SDK manualmente; o AppMint integra isso na compilação.
6. Volte para esta tela do AppMint, mantenha AppMint Push ligado, toque em **Enviar google-services.json (obrigatório)** e selecione o arquivo baixado.
7. Conclua a criação do APK. Instale essa nova build no celular e abra o MiraFriends ao menos uma vez.
8. No Android 13 ou superior, aceite a solicitação de permissão de notificações. Depois, dentro do MiraFriends, abra **Configurações → Mira Personalize → Mira Notifications** e toque em **Ativar notificações neste celular**. Use **Enviar teste** para confirmar a notificação local.

## Ativar o envio pelo painel AppMint

O arquivo `google-services.json` é para a compilação. Para enviar notificações pelo painel AppMint, também é necessário cadastrar uma chave de conta de serviço:

1. No Firebase Console, abra **Configurações do projeto → Contas de serviço**.
2. Gere uma nova chave privada e baixe o JSON da conta de serviço.
3. No AppMint, abra **Home → Notifications**, selecione o MiraFriends e use **Upload key** para enviar essa chave.
4. Não confunda os arquivos: `google-services.json` vai no assistente de build; a chave da conta de serviço vai em **Home → Notifications → Upload key**. Não coloque a chave privada no GitHub, no frontend ou em mensagens públicas.
5. Quando o AppMint confirmar a chave, envie uma notificação de teste somente para seu aparelho. Depois escolha o público e envie para os demais usuários.

## Importante: tipos de notificação

- **Push geral/avisos oficiais:** pode ser enviado pelo painel AppMint para todos os aparelhos registrados ou para um público filtrado.
- **Caixa de entrada nativa:** os pushes do AppMint ficam disponíveis na página Notificações do MiraFriends.
- **Notificações sociais automáticas por evento** (por exemplo, cada nova mensagem privada, curtida ou convite enquanto o destinatário está com o app fechado): exigem ligar cada evento à API `AppMint.notifyUser(...)` ou configurar envio pelo servidor/Firebase. Esta atualização registra a identidade de push e prepara o recebimento, mas não afirma que todos os eventos sociais já disparam push individual.

## Limites e diagnóstico

- Se o status mostrar **Ponte nativa indisponível**, a versão instalada foi compilada sem o recurso Notificações/Push ou não está rodando dentro do APK AppMint.
- Se mostrar **Bloqueadas**, abra Configurações do Android → Apps → MiraFriends → Notificações e permita.
- O pacote Android cadastrado no Firebase deve ser idêntico ao do AppMint. Se não for, as notificações não chegam.
- Depois de instalar a build, abra o app ao menos uma vez e permita notificações.
- Builds antigas podem não exibir os modelos e recursos visuais mais recentes do AppMint Push.
