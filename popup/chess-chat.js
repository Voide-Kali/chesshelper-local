'use strict';
const chatLog = document.getElementById('chess-chat-log');
const chatInput = document.getElementById('chess-chat-input');
const chatSend = document.getElementById('chess-chat-send');
let chatHistory = [];
function addChat(role, text) {
  const line = document.createElement('div');
  line.className = 'chess-chat-line';
  line.textContent = (role === 'user' ? 'Você: ' : 'IA: ') + text;
  chatLog.appendChild(line);
  chatLog.scrollTop = chatLog.scrollHeight;
}
chatSend.addEventListener('click', async () => {
  const question = chatInput.value.trim();
  if (!question) return;
  chatInput.value = '';
  addChat('user', question);
  chatSend.disabled = true;
  try {
    if (typeof chrome.runtime.sendNativeMessage !== 'function') throw new Error('A permissão de comunicação nativa ainda não está ativa no Chrome.');
    const {lastChessAnalysis} = await chrome.storage.local.get('lastChessAnalysis');
    const context = lastChessAnalysis ? `Posição FEN: ${lastChessAnalysis.fen}. Jogada Stockfish: ${lastChessAnalysis.analysis?.bestMove || 'desconhecida'}. Avaliação: ${JSON.stringify(lastChessAnalysis.analysis || {})}.` : 'Não há posição ou jogada recente disponível.';
    let facts = '';
    if (lastChessAnalysis?.fen && lastChessAnalysis.analysis?.bestMove) {
      try {
        const board = new Chess(lastChessAnalysis.fen);
        const uci = lastChessAnalysis.analysis.bestMove;
        const move = board.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4] || 'q'});
        if (move) {
          const names = {p:'peão',n:'cavalo',b:'bispo',r:'torre',q:'dama',k:'rei'};
          facts = ` Fatos verificados: ${move.color === 'w' ? 'brancas' : 'pretas'} movem ${names[move.piece] || move.piece} de ${move.from} para ${move.to}; notação ${move.san}; ${move.captured ? 'captura ' + (names[move.captured] || move.captured) : 'sem captura'}.`;
        }
      } catch (_) { /* Se não for possível validar, use apenas a posição original. */ }
    }
    const userMessage = {role:'user', content: context + facts + '\nPergunta: ' + question};
    const result = await chrome.runtime.sendNativeMessage('ai.chesshelper.stockfish', {type:'chat',messages:[...chatHistory,userMessage]});
    if (!result?.success || !result.text) throw new Error(result?.error || 'A IA não retornou uma resposta.');
    chatHistory.push(userMessage, {role:'assistant',content:result.text});
    chatHistory = chatHistory.slice(-12);
    addChat('assistant', result.text);
  } catch (error) { addChat('assistant', 'Erro: ' + (error.message || String(error))); }
  finally { chatSend.disabled = false; }
});
document.getElementById('chess-chat-clear').addEventListener('click', () => { chatHistory = []; chatLog.replaceChildren(); });
