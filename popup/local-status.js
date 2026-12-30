'use strict';
const status = document.getElementById('local-engine-status');
const button = document.getElementById('local-engine-retry');
async function checkEngine() {
  status.textContent = 'Verificando o Stockfish local…';
  button.disabled = true;
  try {
    if (typeof chrome.runtime.sendNativeMessage !== 'function') {
      throw new Error('Permissão ausente. Reinstale a extensão pela pasta e aceite as permissões do Chrome.');
    }
    const result = await chrome.runtime.sendNativeMessage('ai.chesshelper.stockfish', {
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      depth: 1,
      maxTimeMs: 200
    });
    if (!result || !result.success || !result.data?.analysis?.bestMove) {
      throw new Error(result?.error || 'Não foi possível analisar a posição.');
    }
    status.textContent = 'Stockfish local conectado ✓';
    status.className = 'local-engine-ok';
  } catch (error) {
    status.textContent = 'Stockfish indisponível: ' + (error.message || String(error));
    status.className = 'local-engine-error';
  } finally {
    button.disabled = false;
  }
}
button.addEventListener('click', checkEngine);
checkEngine();
