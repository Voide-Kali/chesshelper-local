#!/usr/bin/python3
import json, struct, sys, subprocess, re, urllib.request, time

def reply(value):
    data=json.dumps(value).encode('utf-8')
    sys.stdout.buffer.write(struct.pack('=I',len(data))+data)
    sys.stdout.buffer.flush()

try:
    header=sys.stdin.buffer.read(4)
    if len(header)!=4: raise ValueError('Missing request')
    size=struct.unpack('=I',header)[0]
    if size>65536: raise ValueError('Request too large')
    request=json.loads(sys.stdin.buffer.read(size))
    if request.get('type') == 'chat':
        history=request.get('messages', [])[-12:]
        if not isinstance(history,list): raise ValueError('Conversa inválida')
        messages=[{'role':'system','content':'Você é um treinador de xadrez. Responda em português de forma clara e breve. Use a posição FEN e a jogada recebidas como contexto. Respeite os fatos verificados da jogada. Não invente peças, capturas ou variantes; se não souber o motivo, diga que é uma hipótese. A avaliação e jogada vêm do Stockfish, não são sua análise independente.'}]
        for item in history:
            if isinstance(item,dict) and item.get('role') in ('user','assistant') and isinstance(item.get('content'),str):
                messages.append({'role':item['role'],'content':item['content'][:3000]})
        payload=json.dumps({'model':'qwen2.5:3b','messages':messages,'stream':False,'options':{'num_predict':300}}).encode()
        req=urllib.request.Request('http://127.0.0.1:11434/api/chat',data=payload,headers={'Content-Type':'application/json'})
        try:
            response=urllib.request.urlopen(req,timeout=180)
        except urllib.error.HTTPError as exc:
            raise ValueError("Modelo de IA indisponível; aguarde o download terminar.") from exc
        except urllib.error.URLError:
            subprocess.Popen(['/usr/local/bin/ollama','serve'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
            for attempt in range(20):
                time.sleep(.5)
                try:
                    response=urllib.request.urlopen(req,timeout=180)
                    break
                except urllib.error.HTTPError as exc:
                    raise ValueError("Modelo de IA indisponível; aguarde o download terminar.") from exc
                except urllib.error.URLError:
                    if attempt==19: raise
        with response:
            result=json.load(response)
        reply({'success':True,'text':result.get('message',{}).get('content','')})
        sys.exit(0)
    fen=request.get('fen','')
    if not isinstance(fen,str) or len(fen)>120 or '\n' in fen or '\r' in fen: raise ValueError('Invalid position')
    depth=max(1,min(int(request.get('depth') or 15),20))
    ms=max(100,min(int(request.get('maxTimeMs') or 3000),5000))
    weak = request.get('weakGame') is True
    if weak: depth = min(depth, 3)
    skill = 0 if weak else 20
    commands=f'uci\nsetoption name Skill Level value {skill}\nisready\nposition fen {fen}\ngo depth {depth} movetime {ms}\n'
    proc=subprocess.Popen(['/usr/games/stockfish'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True,bufsize=1)
    proc.stdin.write(commands); proc.stdin.flush()
    score=0; mate=None; actual_depth=0; move=None; ponder=None
    for line in proc.stdout:
        if line.startswith('info depth '):
            d=re.search(r'\bdepth (\d+)',line)
            sc=re.search(r'\bscore (cp|mate) (-?\d+)',line)
            if d: actual_depth=int(d.group(1))
            if sc:
                score=int(sc.group(2)) if sc.group(1)=='cp' else 0
                mate=int(sc.group(2)) if sc.group(1)=='mate' else None
        if line.startswith('bestmove '):
            parts=line.split(); move=parts[1]
            if len(parts)>3 and parts[2]=='ponder': ponder=parts[3]
            break
    proc.stdin.write('quit\n'); proc.stdin.flush(); proc.wait(timeout=3)
    if not move or move in ('(none)','0000'): raise ValueError('No legal move available')
    reply({'success':True,'data':{'success':True,'analysis':{'bestMove':move,'ponder':ponder,'evaluation':score,'mate':mate,'depth':actual_depth},'meta':{}}})
except Exception as exc:
    reply({'success':False,'error':str(exc)})
