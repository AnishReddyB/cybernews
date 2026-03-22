/* Simple on-site chatbot widget
   - Adds floating chat button and panel
   - Provides simple canned responses and searches `window.__newsArticles`
   - Clicking article items opens site article modal via window.CyberNews_showArticle
*/
(function(){
  function createUI(){
    if(document.getElementById('siteChat')) return;
    const chat = document.createElement('div'); chat.id = 'siteChat'; chat.className = 'site-chat';
    chat.innerHTML = `
      <button id="chatToggle" class="chat-toggle" aria-label="Open chat">💬</button>
      <div id="chatPanel" class="chat-panel" aria-hidden="true">
        <div class="chat-header">Cyber Assistant <button id="chatClose" class="chat-close">×</button></div>
        <div id="chatHistory" class="chat-history"></div>
        <div class="chat-input-row">
          <input id="chatInput" placeholder="Ask about latest threats, CVEs, or the site..." />
          <button id="chatSend" class="btn neon">Send</button>
        </div>
      </div>
    `;
    document.body.appendChild(chat);

    // hookup
    const toggle = document.getElementById('chatToggle');
    const panel = document.getElementById('chatPanel');
    const close = document.getElementById('chatClose');
    const send = document.getElementById('chatSend');
    const input = document.getElementById('chatInput');
    toggle.addEventListener('click', ()=>{ panel.setAttribute('aria-hidden','false'); input.focus(); });
    close.addEventListener('click', ()=>{ panel.setAttribute('aria-hidden','true'); });
    send.addEventListener('click', ()=>{ handleQuery(input.value); input.value=''; input.focus(); });
    input.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ send.click(); } });

    // greeting
    botReply("Hi — I'm Cyber Assistant. Ask me about latest threats, CVEs, or say 'show trending' or 'help'.");
  }

  function botReply(txt, opts){
    const hist = document.getElementById('chatHistory'); if(!hist) return;
    const m = document.createElement('div'); m.className='chat-msg bot';
    m.innerHTML = `<div class="chat-bubble">${txt}</div>`;
    hist.appendChild(m); hist.scrollTop = hist.scrollHeight;
    if(opts && opts.result && opts.result.length){
      // render results as clickable list
      const list = document.createElement('div'); list.className='chat-list';
      opts.result.forEach((a,idx)=>{
        const it = document.createElement('div'); it.className='chat-list-item'; it.textContent = a.title;
        it.addEventListener('click', ()=>{
          // open article modal if exposed
          if(window.CyberNews_showArticle) window.CyberNews_showArticle(a);
        });
        list.appendChild(it);
      });
      hist.appendChild(list); hist.scrollTop = hist.scrollHeight;
    }
  }

  function userMessage(txt){
    const hist = document.getElementById('chatHistory'); if(!hist) return;
    const m = document.createElement('div'); m.className='chat-msg user'; m.innerHTML = `<div class="chat-bubble">${txt}</div>`;
    hist.appendChild(m); hist.scrollTop = hist.scrollHeight;
  }

  function searchArticles(q){
    const arr = window.__newsArticles || [];
    if(!q) return arr.slice(0,6);
    q = q.toLowerCase();
    return arr.filter(a=> (a.title||'').toLowerCase().includes(q) || (a.description||'').toLowerCase().includes(q) || (a.source?.name||'').toLowerCase().includes(q)).slice(0,6);
  }

  function handleQuery(raw){
    const q = (raw||'').trim(); if(!q) return;
    userMessage(q);
    // simple intent matching
    const l = q.toLowerCase();
    if(l.includes('help')){
      botReply("You can ask: 'show latest', 'show trending', 'search <keyword>', 'what is CVE', or ask about a specific headline.");
      return;
    }
    if(l.includes('latest') || l.includes('trending') || l.includes('top')){
      const res = searchArticles('');
      botReply('Here are the latest headlines — click any to view details on-site:', {result: res});
      return;
    }
    if(l.startsWith('search ')){
      const term = l.replace(/^search\s+/, '').trim();
      const res = searchArticles(term);
      if(res.length) botReply(`Search results for "${term}":`, {result: res}); else botReply('No results found for "'+term+'".');
      return;
    }
    if(l.includes('cve')){
      botReply('CVE stands for Common Vulnerabilities and Exposures — you can search CVEs on the CVE page or ask me to search by keyword.');
      return;
    }
    // fallback: try searching
    const res = searchArticles(l);
    if(res.length){ botReply('I found these articles that match your query:', {result: res}); return; }
    // Call AI proxy for more comprehensive answers
    botReply('Thinking...');
    callAi(q).then(replyText=>{
      // replace last bot "Thinking..." with AI answer
      const hist = document.getElementById('chatHistory');
      // remove last bot 'Thinking...' node if present
      const nodes = hist.querySelectorAll('.chat-msg.bot');
      if(nodes && nodes.length){
        const last = nodes[nodes.length-1];
        if(last && last.textContent && last.textContent.trim()==='Thinking...') last.remove();
      }
      botReply(replyText || "I couldn't get a response from the AI.");
    }).catch(err=>{
      botReply('AI error: '+(err&&err.message?err.message:err));
    });
  }

  async function callAi(message){
    try{
      // allow overriding proxy URL (useful if site served on different port)
      const endpoint = window.CHAT_PROXY_URL || 'http://localhost:3000/api/chat';
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({message})
      });
      if(!resp.ok){
        const t = await resp.text(); throw new Error(t || 'AI request failed');
      }
      const data = await resp.json();
      return data.reply;
    }catch(e){
      console.error('AI call error', e);
      throw e;
    }
  }

  // styles inserted dynamically to avoid editing CSS file further
  function injectStyles(){
    if(document.getElementById('siteChatStyles')) return;
    const s = document.createElement('style'); s.id='siteChatStyles'; s.textContent = `
    .site-chat{position:fixed;right:18px;bottom:18px;z-index:1400;font-family:inherit}
    .chat-toggle{width:56px;height:56px;border-radius:999px;background:var(--neon-pink, #ff3bd1);color:#fff;border:none;box-shadow:0 8px 30px rgba(0,0,0,0.6);cursor:pointer}
    .chat-panel{width:360px;max-width:calc(100vw - 40px);height:480px;border-radius:12px;background:linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01));backdrop-filter:blur(10px);box-shadow:0 30px 80px rgba(2,8,20,0.8);display:flex;flex-direction:column;overflow:hidden;margin-bottom:8px}
    .chat-panel[aria-hidden="true"]{display:none}
    .chat-header{padding:12px 14px;font-weight:700;border-bottom:1px solid rgba(255,255,255,0.03);display:flex;justify-content:space-between;align-items:center}
    .chat-history{padding:12px;flex:1;overflow:auto}
    .chat-input-row{display:flex;gap:8px;padding:10px;border-top:1px solid rgba(255,255,255,0.02)}
    .chat-input-row input{flex:1;padding:8px;border-radius:8px;border:1px solid rgba(255,255,255,0.04);background:transparent;color:var(--muted)}
    .chat-msg{margin-bottom:10px;display:flex}
    .chat-msg.user{justify-content:flex-end}
    .chat-msg .chat-bubble{max-width:78%;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,0.02)}
    .chat-msg.user .chat-bubble{background:var(--neon-blue);color:#021018}
    .chat-list{padding:8px}
    .chat-list-item{padding:8px;border-radius:8px;margin-bottom:6px;background:rgba(255,255,255,0.02);cursor:pointer}
    `;
    document.head.appendChild(s);
  }

  injectStyles(); createUI();

})();
