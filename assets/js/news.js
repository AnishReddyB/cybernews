/* news.js — Fetches cyber news and populates homepage and threat feed
   Notes:
   - For NewsAPI: set NEWSAPI_KEY in this file or via global variable.
   - If API key missing or request fails, uses embedded sample data.
*/
const NewsModule=(function(){
  const NEWSAPI_KEY = 'f1bbed74f85740c28b53c758d9cd0a3d';// NewsAPI.org key (inserted per user request)
  const sample = [
    {title:'New ransomware campaign targets healthcare',description:'A ransomware group is exploiting RDP misconfigurations to deploy a new loader and encrypt patient data.',source:{name:'ThreatPost'},url:'#',publishedAt:'2026-01-10T08:00:00Z',category:'ransomware',severity:'High'},
    {title:'Phishing kits circulate via AI-generated pages',description:'Attackers deploy AI-generated landing pages to improve phishing success and avoid detection.',source:{name:'The Hacker News'},url:'#',publishedAt:'2026-01-12T11:00:00Z',category:'phishing',severity:'Medium'},
    {title:'Zero-day in popular web server disclosed',description:'A critical remote code execution bug was disclosed and is being actively exploited in the wild.',source:{name:'BleepingComputer'},url:'#',publishedAt:'2026-01-13T19:00:00Z',category:'zero-day',severity:'High'},
    {title:'Malware family X updates evasion techniques',description:'New evasion modules allow Malware X to bypass common sandbox heuristics.',source:{name:'SecurityWeek'},url:'#',publishedAt:'2026-01-09T05:00:00Z',category:'malware',severity:'Medium'}
  ];

  async function fetchNews(){
    try{
      if(!NEWSAPI_KEY) throw new Error('No API key');
      const q = encodeURIComponent('cybersecurity OR hacking OR ransomware OR malware');
      const url = `https://newsapi.org/v2/everything?q=${q}&pageSize=15&sortBy=publishedAt&language=en&apiKey=${NEWSAPI_KEY}`;
      const r = await fetch(url);
      if(!r.ok) throw new Error('NewsAPI failed');
      const data = await r.json();
      return data.articles.map(a=>({title:a.title,description:a.description||'',content:a.content||'',source:a.source,url:a.url,publishedAt:a.publishedAt,category:'unknown',severity:'Low'}));
    }catch(e){
      console.warn('News fetch failed, using sample data',e.message);
      return sample;
    }
  }

  function formatTime(iso){
    const d=new Date(iso);
    return d.toLocaleString();
  }

  function populateTicker(articles){
    const t=document.getElementById('breakingTicker');
    if(!t) return;
    t.innerHTML='';
    const frag=document.createDocumentFragment();
    const titem=document.createElement('div');
    titem.className='ticker-item';
    const tickerText = articles.map(a=>`[${a.source.name}] ${a.title}`).join('   •   ');
    titem.textContent = tickerText;
    // adapt animation duration to content length for readable scrolling
    try{
      const approxChars = (tickerText || '').length;
      // base multiplier: 0.25s per character for much slower scroll
      // clamp between 40s and 120s for long and readable runs
      const computed = Math.ceil(Math.max(40, Math.min(120, approxChars * 0.25)));
      titem.style.animationDuration = computed + 's';
    }catch(e){
      // fallback to CSS default
    }
    frag.appendChild(titem);
    t.appendChild(frag);
  }

  function populateHome(articles){
    const trending=document.getElementById('trendingList');
    const breaches=document.getElementById('breachesList');
    if(trending){
      trending.innerHTML='';
      articles.slice(0,6).forEach(a=>{
        const div=document.createElement('div');div.className='item';
        div.style.cursor = 'pointer';
        div.innerHTML = `<div style="flex:1"><strong>${a.title}</strong><div class='muted'>${a.source.name} • ${formatTime(a.publishedAt)}</div></div><div class='badge ${a.severity?.toLowerCase()||'low'}'>${a.severity||'Low'}</div>`;
        div.addEventListener('click', ()=> openArticle(a));
        trending.appendChild(div);
      });
    }
    if(breaches){
      breaches.innerHTML='';
      articles.slice(0,4).forEach((a,i)=>{
        const d=document.createElement('div');d.className='breach';d.style.cursor='pointer';
        d.innerHTML = `<strong>${a.title}</strong><div class='muted'>Source: ${a.source.name}</div><div style='margin-top:8px'><span class='badge ${a.severity?.toLowerCase()||'low'}'>${a.severity||'Low'}</span></div>`;
        d.addEventListener('click', ()=> openArticle(a));
        breaches.appendChild(d);
      });
    }
    // severity counts
    const counts={High:0,Medium:0,Low:0};
    articles.forEach(a=>{counts[a.severity] = (counts[a.severity]||0)+1});
    document.getElementById('highCount')&&(document.getElementById('highCount').textContent=counts.High||0);
    document.getElementById('medCount')&&(document.getElementById('medCount').textContent=counts.Medium||0);
    document.getElementById('lowCount')&&(document.getElementById('lowCount').textContent=counts.Low||0);
  }

  function populateTimeline(articles){
    const t=document.getElementById('timeline');if(!t) return;
    t.innerHTML='';
    articles.forEach(a=>{
      const e=document.createElement('div');e.className='entry cve-card';
      e.style.cursor = 'pointer';
      e.innerHTML=`<div class='time'>${formatTime(a.publishedAt)}</div><div><strong>${a.title}</strong><div class='muted'>${a.source.name}</div></div><div><span class='badge ${a.severity?.toLowerCase()||'low'}'>${a.severity||'Low'}</span></div>`;
      e.addEventListener('click', ()=> openArticle(a));
      t.appendChild(e);
    });
  }

  function populateSidebarFeeds(articles){
    // populate left sidebar with first half of articles
    const leftFeed = document.getElementById('leftNewsFeed');
    if(leftFeed){
      leftFeed.innerHTML='';
      const leftArticles = articles.slice(0, 5);
      leftArticles.forEach(a=>{
        const post = document.createElement('div');
        post.className = 'news-post';
        post.style.cursor = 'pointer';
        const imageSvg = generateNewsSvg(a.category||'unknown');
        post.innerHTML = `
          <div class='news-post-image'>${imageSvg}</div>
          <div class='news-post-content'>
            <div class='news-post-title'>${a.title}</div>
            <div class='news-post-source'>${a.source.name}</div>
            <span class='news-post-badge badge ${a.severity?.toLowerCase()||'low'}'>${a.severity||'Low'}</span>
          </div>
        `;
        post.addEventListener('click', ()=> openArticle(a));
        leftFeed.appendChild(post);
      });
    }

    // populate right sidebar with next set of articles
    const rightFeed = document.getElementById('rightNewsFeed');
    if(rightFeed){
      rightFeed.innerHTML='';
      const rightArticles = articles.slice(5, 10);
      rightArticles.forEach(a=>{
        const post = document.createElement('div');
        post.className = 'news-post';
        post.style.cursor = 'pointer';
        const imageSvg = generateNewsSvg(a.category||'unknown');
        post.innerHTML = `
          <div class='news-post-image'>${imageSvg}</div>
          <div class='news-post-content'>
            <div class='news-post-title'>${a.title}</div>
            <div class='news-post-source'>${a.source.name}</div>
            <span class='news-post-badge badge ${a.severity?.toLowerCase()||'low'}'>${a.severity||'Low'}</span>
          </div>
        `;
        post.addEventListener('click', ()=> openArticle(a));
        rightFeed.appendChild(post);
      });
    }
  }

  function generateNewsSvg(category){
    const icons = {
      'ransomware': '🔐',
      'phishing': '🎣',
      'zero-day': '⚡',
      'malware': '🦠',
      'breach': '💔',
      'vulnerability': '🔓',
      'unknown': '📰'
    };
    const icon = icons[category.toLowerCase()] || icons.unknown;
    return `<div style="font-size:3rem;display:flex;align-items:center;justify-content:center;height:100%">${icon}</div>`;
  }

  // stored articles for modal/pagination
  let articlesStore = [];
  const MODAL_PAGE = 6;

  function openModal(){
    const m=document.getElementById('newsModal'); if(!m) return;
    m.setAttribute('aria-hidden','false');
    m.querySelector('#modalNewsList').innerHTML='';
    m.dataset.offset = '0';
    renderModalPage(0);
  }

  function closeModal(){
    const m=document.getElementById('newsModal'); if(!m) return;
    m.setAttribute('aria-hidden','true');
  }

  function renderModalPage(offset){
    const list = document.getElementById('modalNewsList'); if(!list) return;
    const start = parseInt(offset,10) || 0;
    const page = articlesStore.slice(start, start + MODAL_PAGE);
    page.forEach(a=>{
      const it = document.createElement('div'); it.className='modal-item';
      it.innerHTML = `<div style="flex:1"><a href="${a.url||'#'}" target="_blank"><strong>${a.title}</strong></a><div class='meta'>${a.source.name} • ${new Date(a.publishedAt).toLocaleString()}</div></div><div><span class='badge ${ (a.severity||'low').toLowerCase() }'>${a.severity||'Low'}</span></div>`;
      list.appendChild(it);
    });
    const newOffset = start + page.length;
    const loadBtn = document.getElementById('modalLoadMore');
    if(newOffset >= articlesStore.length) loadBtn.style.display='none'; else { loadBtn.style.display='inline-block'; document.getElementById('newsModal').dataset.offset = String(newOffset); }
  }

  /* Article detail modal (uses existing HTML if available) */
  function setupArticleModal(){
    const m = document.getElementById('articleModal');
    if(!m) return;
    
    const closeBtn = document.getElementById('articleModalClose');
    if(closeBtn) {
      closeBtn.addEventListener('click', ()=> m.setAttribute('aria-hidden','true'));
    }
    
    m.addEventListener('click', (e)=>{
      if(e.target===m) m.setAttribute('aria-hidden','true');
    });
    
    document.addEventListener('keydown', (e)=>{
      if(e.key==='Escape' && m.getAttribute('aria-hidden')==='false') {
        m.setAttribute('aria-hidden','true');
      }
    });
  }

  function openArticle(a){
    const m = document.getElementById('articleModal');
    if(!m) return;
    
    m.setAttribute('aria-hidden','false');
    const title = document.getElementById('articleTitle');
    const meta = document.getElementById('articleMeta');
    const body = document.getElementById('articleBody');
    const openBtn = document.getElementById('articleOpenBtn');
    
    if(title) title.textContent = a.title || 'Article';
    if(meta) meta.textContent = (a.source?.name||'') + ' • ' + (new Date(a.publishedAt).toLocaleString()||'');
    
    // show description or fallback to content
    if(body){
      body.innerHTML = '';
      if(a.description) body.textContent = a.description;
      else if(a.content) body.textContent = a.content;
      else body.innerHTML = `<p>No full text available. Use 'Open original' to read the source.</p>`;
    }
    
    if(openBtn){
      openBtn.href = a.url || '#';
      openBtn.style.display = (a.url && a.url !== '#') ? 'inline-block' : 'none';
    }
  }

  async function init(){
    const articles = await fetchNews();
    articlesStore = articles || [];
    // expose articles globally for other modules (chatbot, debug)
    window.__newsArticles = articlesStore;
    populateTicker(articles);
    populateHome(articles);
    populateTimeline(articles);
    populateSidebarFeeds(articles);
    
    // Setup article modal
    setupArticleModal();

    // Hook up feed filters
    const apply=document.getElementById('applyFilters');
    if(apply){
      apply.addEventListener('click', ()=>{
        const cat=document.getElementById('categorySelect').value;
        const q=document.getElementById('feedSearch').value.toLowerCase();
        let filtered = articles;
        if(cat && cat!=='all') filtered = filtered.filter(a=>a.category===cat);
        if(q) filtered = filtered.filter(a=> (a.title||'').toLowerCase().includes(q) || (a.source.name||'').toLowerCase().includes(q));
        populateTimeline(filtered);
      });
    }

    // Modal interactions
    const moreBtns = document.querySelectorAll('#moreNewsBtn');
    moreBtns.forEach(b=>b.addEventListener('click', openModal));
    const close = document.getElementById('newsModalClose'); if(close) close.addEventListener('click', closeModal);
    const modal = document.getElementById('newsModal'); if(modal){ modal.addEventListener('click', (e)=>{ if(e.target===modal) closeModal(); }); }
    const loadMore = document.getElementById('modalLoadMore'); if(loadMore) loadMore.addEventListener('click', ()=>{ const m=document.getElementById('newsModal'); const off = parseInt(m.dataset.offset||'0',10); renderModalPage(off); });
    document.addEventListener('keydown', (e)=>{ if(e.key==='Escape') closeModal(); });
  }

  // expose helper to open article modal from other scripts
  function exposeHelpers(){
    window.CyberNews_showArticle = openArticle;
  }

  exposeHelpers();

  return {init};
})();

window.addEventListener('DOMContentLoaded', ()=>{NewsModule.init();});
