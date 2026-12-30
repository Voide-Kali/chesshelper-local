# ChessHelper local

Adaptação local da extensão ChessHelper.ai 1.0.12 fornecida pelo usuário. Inclui uma interface em português, integração experimental com Stockfish e conversa local usando Ollama. A extensão original e seus recursos pertencem aos respectivos responsáveis; a licença de redistribuição do pacote original não foi identificada.

## Requisitos

- Google Chrome com suporte a extensões Manifest V3.
- Python 3 e Stockfish instalado em `/usr/games/stockfish`.
- Para conversa: Ollama com o modelo `qwen2.5:3b` instalado (`ollama pull qwen2.5:3b`).

## Instalação no Linux

1. Abra `chrome://extensions`, ative o modo do desenvolvedor e selecione **Carregar sem compactação**. Escolha a pasta deste projeto.
2. Anote o ID exibido no cartão da extensão.
3. Crie o arquivo `~/.config/google-chrome/NativeMessagingHosts/ai.chesshelper.stockfish.json` com o conteúdo abaixo. Troque o caminho pelo caminho absoluto de `stockfish-host.py` e substitua `ID_DA_EXTENSAO` pelo ID anotado.

```json
{
  "name": "ai.chesshelper.stockfish",
  "description": "Local Stockfish analysis for ChessHelper",
  "path": "/caminho/absoluto/stockfish-host.py",
  "type": "stdio",
  "allowed_origins": ["chrome-extension://ID_DA_EXTENSAO/"]
}
```

4. Torne o script executável com `chmod +x stockfish-host.py`. Recarregue a extensão e verifique **Análise local** na janela dela.

O caminho de Ollama no script é `/usr/local/bin/ollama`; ajuste-o se a instalação usar outro local. As funcionalidades locais dependem da permissão `nativeMessaging`. A conversa usa a última análise registrada e pode produzir respostas incorretas. A lista de metas é manual e não desbloqueia conquistas oficiais.

A extensão deriva de um pacote de terceiros. O funcionamento em diferentes versões do Chrome, no Chess.com e no Lichess ainda não foi verificado de ponta a ponta. Consulte as regras da plataforma antes de usar assistência em partidas.
