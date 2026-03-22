/* cve.js — Simple CVE search using NVD API v2 (optional API key)
   - Configure NVD_API_KEY variable below if you have one.
   - Falls back to sample results if request fails.
*/
const CVEModule=(function(){
  const NVD_API_KEY = '';// optional: your NVD API key
  const sample = [{id:'CVE-2023-0001',summary:'Sample vulnerability affecting OpenSSL',cvss:9.1,vector:'NETWORK',products:['OpenSSL 1.1.1','libssl']}];

  function severityFromScore(s){ if(s>=9) return 'critical'; if(s>=7) return 'high'; if(s>=4) return 'medium'; return 'low'; }

  async function queryNVD(q){
    try{
      if(!q) return [];
      const endpoint = `https://services.nvd.nist.gov/rest/json/cves/2.0?keyword=${encodeURIComponent(q)}`;
      const headers = NVD_API_KEY? { 'apiKey': NVD_API_KEY } : {};
      const r = await fetch(endpoint, {headers});
      if(!r.ok) throw new Error('NVD error');
      const data = await r.json();
      if(!data.vulnerabilities) return [];
      return data.vulnerabilities.map(v=>{
        const cv = v.cve;
        const id = cv.id || cv.CVE_data_meta?.ID || 'unknown';
        const desc = (cv.descriptions && cv.descriptions[0] && cv.descriptions[0].value) || '';
        const score = (v.metrics && v.metrics.cvssMetricV31 && v.metrics.cvssMetricV31[0] && v.metrics.cvssMetricV31[0].cvssData.baseScore) || (v.metrics && v.metrics.cvssMetricV2 && v.metrics.cvssMetricV2[0] && v.metrics.cvssMetricV2[0].cvssData.baseScore) || 0;
        return {id,summary:desc,cvss:score,products:[]};
      });
    }catch(e){
      console.warn('CVE query failed, using sample', e.message);
      return sample;
    }
  }

  function renderResults(items){
    const out=document.getElementById('cveResults');
    if(!out) return;
    out.innerHTML='';
    if(!items || items.length===0){ out.innerHTML='<div class="placeholder">No results</div>'; return; }
    items.forEach(it=>{
      const el=document.createElement('div'); el.className='cve-card';
      const sev = severityFromScore(it.cvss||0);
      const cvssClass = sev==='critical'?'critical':sev==='high'?'high':sev==='medium'?'medium':'low';
      el.innerHTML = `<div><a href="https://nvd.nist.gov/vuln/detail/${it.id}" target="_blank"><strong>${it.id}</strong></a><div class='muted'>${it.summary}</div></div><div style='text-align:right'><div class='cvss ${cvssClass}'>${(it.cvss||0).toFixed(1)}</div><div style='margin-top:8px'>Affected: ${ (it.products && it.products.length) ? it.products.slice(0,3).join(', ') : 'Multiple'}</div></div>`;
      out.appendChild(el);
    });
  }

  function init(){
    const btn=document.getElementById('cveSearchBtn');
    const qInput=document.getElementById('cveQuery');
    if(btn && qInput){
      btn.addEventListener('click', async ()=>{
        btn.disabled=true; btn.textContent='Searching...';
        const q=qInput.value.trim();
        const items = await queryNVD(q);
        renderResults(items);
        btn.disabled=false; btn.textContent='Search CVE';
      });
    }
  }

  return {init};
})();

window.addEventListener('DOMContentLoaded', ()=>{CVEModule.init();});
