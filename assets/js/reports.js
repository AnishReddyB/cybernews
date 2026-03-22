/* reports.js — renders charts for Reports page and enables PDF download
   Uses Chart.js for charts and html2canvas + jsPDF to create downloadable PDFs
*/
(function(){
  // Sample data (replace with dynamic data later)
  const weeklyData = {
    labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    incidents: [12,18,9,22,14,7,11],
    severityHigh: [4,6,3,9,5,2,4]
  };

  const monthlyData = {
    labels: ['Week 1','Week 2','Week 3','Week 4'],
    breaches: [5,8,7,10],
    cvssAvg: [6.2,7.1,5.9,6.8]
  };

  const quarterlyData = {
    labels: ['Q1','Q2','Q3','Q4'],
    incidents: [45,62,58,74]
  };

  const yearlyData = {
    labels: ['2019','2020','2021','2022','2023','2024'],
    incidents: [420,512,610,480,530,590]
  };

  const sectorData = {
    labels: ['Healthcare','Finance','Retail','Education','Government','Tech'],
    values: [28,22,14,10,16,10]
  };

  let weeklyChart=null, monthlyChart=null;
  let quarterlyChart=null, yearlyChart=null, sectorChart=null;

  function createWeeklyChart(){
    const ctx = document.getElementById('weeklyChart').getContext('2d');
    if(weeklyChart) weeklyChart.destroy();
    weeklyChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: weeklyData.labels,
        datasets: [
          {label:'Incidents',data:weeklyData.incidents,backgroundColor:'rgba(0,224,255,0.6)'},
          {label:'High severity',data:weeklyData.severityHigh,backgroundColor:'rgba(194,123,255,0.6)'}
        ]
      },
      options:{responsive:true,plugins:{legend:{position:'top'}}}
    });
  }

  function createMonthlyChart(){
    const ctx = document.getElementById('monthlyChart').getContext('2d');
    if(monthlyChart) monthlyChart.destroy();
    monthlyChart = new Chart(ctx, {
      type: 'line',
      data: {labels: monthlyData.labels,datasets:[{label:'Breaches',data:monthlyData.breaches,borderColor:'rgba(122,255,122,0.9)',backgroundColor:'rgba(122,255,122,0.2)',tension:0.3},{label:'Avg CVSS',data:monthlyData.cvssAvg,borderColor:'rgba(0,224,255,0.9)',backgroundColor:'rgba(0,224,255,0.15)',tension:0.3}]},
      options:{responsive:true,plugins:{legend:{position:'top'}}}
    });
  }

  function createQuarterlyChart(){
    const ctx = document.getElementById('quarterlyChart').getContext('2d');
    if(quarterlyChart) quarterlyChart.destroy();
    quarterlyChart = new Chart(ctx, {type:'bar',data:{labels:quarterlyData.labels,datasets:[{label:'Incidents',data:quarterlyData.incidents,backgroundColor:'rgba(0,224,255,0.6)'}]},options:{responsive:true}});
  }

  function createYearlyChart(){
    const ctx = document.getElementById('yearlyChart').getContext('2d');
    if(yearlyChart) yearlyChart.destroy();
    yearlyChart = new Chart(ctx, {type:'line',data:{labels:yearlyData.labels,datasets:[{label:'Incidents',data:yearlyData.incidents,borderColor:'rgba(122,255,122,0.9)',backgroundColor:'rgba(122,255,122,0.12)',tension:0.2}]},options:{responsive:true}});
  }

  function createSectorChart(){
    const ctx = document.getElementById('sectorChart').getContext('2d');
    if(sectorChart) sectorChart.destroy();
    sectorChart = new Chart(ctx, {type:'doughnut',data:{labels:sectorData.labels,datasets:[{data:sectorData.values,backgroundColor:['#00e0ff','#7aff7a','#c27bff','#ffd86b','#ff8a00','#57e657']}]},options:{responsive:true,plugins:{legend:{position:'right'}}}});
  }

  async function downloadChartAsPDF(containerId, filename){
    const container = document.getElementById(containerId);
    if(!container) return;
    // ensure visible for capture
    const prevDisplay = container.style.display;
    container.style.display = 'block';
    await new Promise(r=>setTimeout(r,250));
    try{
      const canvas = await html2canvas(container, {scale:2,backgroundColor:null});
      const imgData = canvas.toDataURL('image/png');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({orientation:'landscape',unit:'pt',format:[canvas.width, canvas.height]});
      pdf.addImage(imgData,'PNG',0,0,canvas.width,canvas.height);
      pdf.save(filename);
    }catch(e){
      console.error('PDF export failed',e);
      alert('PDF export failed — check console for details.');
    }finally{
      container.style.display = prevDisplay;
    }
  }

  function exportCSV(){
    const rows = [['label','value']];
    sectorData.labels.forEach((l,i)=>rows.push([l, sectorData.values[i]]));
    const csv = rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], {type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'cybernews-sector-data.csv'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  function init(){
    // Create all charts on page load
    createWeeklyChart();
    createMonthlyChart();
    createQuarterlyChart();
    createYearlyChart();
    createSectorChart();

    // Download buttons
    const dlW = document.getElementById('downloadWeeklyBtn');
    const dlM = document.getElementById('downloadMonthlyBtn');
    const dlQ = document.getElementById('downloadQuarterlyBtn');
    const dlY = document.getElementById('downloadYearlyBtn');
    const dlCsv = document.getElementById('exportCsvBtn');

    dlW && dlW.addEventListener('click', async ()=>{
      await downloadChartAsPDF('weeklyChartContainer','CyberNews-weekly-report.pdf');
    });
    dlM && dlM.addEventListener('click', async ()=>{
      await downloadChartAsPDF('monthlyChartContainer','CyberNews-monthly-report.pdf');
    });
    dlQ && dlQ.addEventListener('click', async ()=>{
      await downloadChartAsPDF('quarterlyChartContainer','CyberNews-quarterly-report.pdf');
    });
    dlY && dlY.addEventListener('click', async ()=>{
      await downloadChartAsPDF('yearlyChartContainer','CyberNews-yearly-report.pdf');
    });
    dlCsv && dlCsv.addEventListener('click', exportCSV);
  }

  window.addEventListener('DOMContentLoaded', init);
})();
