# Sagui

App para Windows que fica no topo da tela. Baseado no código MIT do Coucou (ver LICENSE),
com nome, mascote, ícone e sons próprios.

## Como gerar o instalador
1. Crie um repositório no github.com (pode ser privado).
2. Envie o conteúdo desta pasta, incluindo a pasta `.github` (pelo GitHub Desktop é o mais fácil).
3. Abra a aba **Actions** › **Gerar instalador do Sagui**. Se não iniciar sozinho, clique em **Run workflow**.
4. Ao terminar, baixe **Sagui-instalador** no fim da página da execução.

O instalador não é assinado: o Windows pode mostrar o aviso do SmartScreen.

## Funções novas
- **Timer de foco:** botão ⏱ no topo da ilha; cada clique muda o tempo (5, 10, 15, 30, 60, desligado).
- **Agenda:** salve o link secreto `.ics` (https) da sua agenda no arquivo
  `%APPDATA%\app.sagui.desktop\agenda.txt`. O aviso aparece 10 minutos antes.
  Eventos de dia inteiro e repetições mensais/anuais não geram aviso.

## Ainda não verificado
O app não foi compilado nem aberto no Windows. Sem atualização automática.
