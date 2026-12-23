/* Logică comună pentru index.html și admin.html */
const AG = {
  MONTHS: ['Ianuarie','Februarie','Martie','Aprilie','Mai','Iunie','Iulie','August','Septembrie','Octombrie','Noiembrie','Decembrie'],
  esc(v){ return String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); },
  today(){ const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); },
  // Semestrul I: septembrie–decembrie; Semestrul II: ianuarie–august
  semOf(iso){ const m = +String(iso).slice(5,7); return (m >= 9 && m <= 12) ? 1 : 2; },
  fmtDate(iso){ const p = String(iso||'').split('-'); return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : ''; },
  num(v){ const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; },
  fmtNum(n){ return n === null || n === undefined ? '–' : (Math.round(n*10)/10).toString().replace('.', ','); },
  sortByDate(arr){ return arr.sort((a,b) => String(a.date).localeCompare(String(b.date))); },

  gradesIn(subject, sem){
    return AG.sortByDate((subject.grades || []).filter(g => g.date && AG.semOf(g.date) === sem).slice());
  },
  // medie semestrială a unei discipline: număr, sau ultimul calificativ (ex. „Bine”)
  subjectAvg(subject, sem){
    const gs = AG.gradesIn(subject, sem);
    const nums = gs.map(g => AG.num(g.value)).filter(n => n !== null);
    if (nums.length) return AG.fmtNum(nums.reduce((a,b) => a+b, 0) / nums.length);
    return gs.length ? String(gs[gs.length-1].value) : '–';
  },
  // media pusă manual din admin (subject.avg = { "1": "8,5", "2": "9" }); '' dacă nu e pusă
  setAvg(subject, sem){ return String((subject.avg || {})[sem] ?? '').trim(); },
  overallAvg(data, sem){
    const avgs = data.subjects.map(s => {
      const nums = AG.gradesIn(s, sem).map(g => AG.num(g.value)).filter(n => n !== null);
      return nums.length ? nums.reduce((a,b) => a+b, 0) / nums.length : null;
    }).filter(n => n !== null);
    return avgs.length ? AG.fmtNum(avgs.reduce((a,b) => a+b, 0) / avgs.length) : '–';
  },
  recentGrades(data, limit){
    const all = [];
    data.subjects.forEach(s => (s.grades || []).forEach((g, i) => all.push({date: g.date, subject: s.name, value: g.value, i})));
    all.sort((a,b) => String(b.date).localeCompare(String(a.date)) || b.i - a.i);
    return all.slice(0, limit || 5);
  },
  isMotivated(a){ return String(a.status||'').toLowerCase().startsWith('motiv'); },
  absCount(data, sem){
    const list = (data.absences || []).filter(a => AG.semOf(a.date) === sem);
    const mot = list.filter(AG.isMotivated).length;
    return { mot, nemot: list.length - mot, total: list.length };
  },
  attendance(data){
    const base = +((data.settings || {}).lessonsTotal) || 0;
    if (!base) return null;
    const abs = (data.absences || []).length;
    return Math.max(0, Math.min(100, Math.round((1 - abs / base) * 100)));
  },
  absBySubject(data){
    const m = {};
    (data.absences || []).forEach(a => { m[a.subject || '—'] = (m[a.subject || '—'] || 0) + 1; });
    return Object.entries(m).sort((a,b) => b[1] - a[1]);
  }
};
