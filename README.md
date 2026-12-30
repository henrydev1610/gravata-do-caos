# Gravata ou Caos — versão local para VS Code

Projeto original de minigame em navegador, com Canvas 2D e JavaScript ES Modules. Não depende de Next.js, Phaser ou serviços externos nesta versão. Todos os assets visualmente aprovados e a versão mais recente das mecânicas estão incluídos.

## Rodar no Windows (PowerShell)

1. Instale Node.js 20 ou superior se necessário.
2. Extraia o ZIP; abra a pasta `gravata-ou-caos` no VS Code.
3. Abra o terminal integrado no VS Code e execute:

```powershell
npm run dev
```

Não é necessário executar `npm install`: não há dependências npm.

Abra http://localhost:3000 no navegador.

Se a porta estiver ocupada, use:

```powershell
$env:PORT = "3100"
npm run dev
```

## Como colocar apenas as falas importantes

A gravação integral fornecida pelo usuário encontra-se em `audio-source/discussao.mp3`, fora da pasta de publicação do jogo. O arquivo tem 5:42 de duração.

1. Com o servidor rodando, acesse http://localhost:3000/audio-editor.html.
2. Ouça a gravação. Localize as falas marcantes (por exemplo, quando há a pergunta sobre a gravata ou o debate sobre a vestimenta).
3. Marque início e fim, dê um nome ao trecho e clique **Ouvir trecho** para conferir.
4. Clique **Adicionar trecho**. Repita para outras falas (máximo 12 trechos, cada um de 0,4 a 20 s).
5. Clique **Salvar trechos no jogo**. O editor normaliza e exporta somente as seleções em WAV mono, evitando cortes secos através de um fade curto.
6. Abra ou recarregue http://localhost:3000 e jogue. As falas são reproduzidas em sequência aleatória, com intervalos, sem sobreposição e com pausa/retomada. O botão FALAS e o controle VOL são independentes dos efeitos; o botão SOM silencia tudo.

A seleção inicial está vazia: o ambiente de desenvolvimento não permitiu escutar o MP3 e a edição não inventa timestamps. Os arquivos de áudio são gravados com segurança pelo servidor local em `dist/assets/audio/selected/` e registrados em `dist/assets/audio/clips.json`. O áudio integral **não** é usado na execução normal do jogo.

Não exponha o servidor local na internet. Para distribuir externamente as falas, confirme as condições de uso da gravação original. O projeto é uma sátira independente e não representa endosso dos participantes.

## Estrutura

- `dist/index.html`: interface do jogo.
- `dist/game.js`: renderização e controles.
- `dist/engine.js`: regras, colisões, dificuldade, coletáveis.
- `dist/speech.js`: reprodução dos trechos.
- `dist/audio-editor.html` e `dist/audio-editor.js`: editor local de áudio.
- `dist/assets/`: sprites e cenários em pixel art, áudios selecionados.
- `audio-source/discussao.mp3`: gravação original recebida.
- `scripts/dev-server.mjs`: servidor local para visualização e gravação dos recortes.
- `tests/`: testes automatizados.

## Testar

```powershell
npm test
```

## Controles

Espaço / seta para cima: pular. Seta para baixo: deslizar. ESC: pausar. No celular, os botões são exibidos na interface.

## Histórico

Esta cópia local continua a partir da versão hospedada 0.4, acrescentando o editor de falas e o sistema de reprodução seletiva. Ela não modifica automaticamente a versão hospedada.
