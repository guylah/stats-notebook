
/* ---------- home v2: day-by-day plan up to the exam date ---------- */
const DAYS_HE = ['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'];
function isoDay(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function fmtDay(d){ return 'יום '+DAYS_HE[d.getDay()]+' '+d.getDate()+'.'+(d.getMonth()+1); }
function buildPlan(examISO){
  const today = new Date(); today.setHours(0,0,0,0);
  const exam = new Date(examISO+'T00:00:00');
  const days = []; for (let d = new Date(today); d < exam; d.setDate(d.getDate()+1)) days.push(new Date(d));
  const D = days.length; if (D < 1) return {days:[], note:'תאריך הבחינה כבר עבר או שהוא היום. בחר תאריך עתידי.'};
  const R = D >= 4 ? Math.max(1, Math.round(D*0.2)) : 0, Sd = D - R;
  const PU = UNITS.filter(u=>!u.review);
  const W = PU.reduce((s,u)=>s+UNIT_WEIGHT[u.n],0);
  const tasks = days.map(()=>[]);
  let cs = 0;
  PU.forEach(u => {
    const w = UNIT_WEIGHT[u.n], ce = cs + w;
    const d0 = Math.min(Sd-1, Math.floor(cs/W*Sd)), d1 = Math.min(Sd-1, Math.floor((ce-1e-9)/W*Sd));
    const span = [];
    for (let i=d0; i<=d1; i++){ const a = Math.max(cs, i*W/Sd), b = Math.min(ce, (i+1)*W/Sd); if (b-a > 0.15*Math.min(w, W/Sd) || d0===d1) span.push(i); }
    if (!span.length) span.push(d0);
    span.forEach((i,k) => {
      const tag = u.ready ? '' : ' <span class="muted">(בבנייה)</span>';
      let t;
      if (span.length===1) t = 'יחידה '+u.n+' · '+u.t+': כל השיעור, המעבדה ושאלות התרגול';
      else if (k===0) t = 'יחידה '+u.n+' · '+u.t+': מתחילים את השיעור';
      else if (k===span.length-1) t = 'יחידה '+u.n+': מסיימים, שאלות תרגול ובעיות מודרכות';
      else t = 'יחידה '+u.n+': ממשיכים בשיעור ובמעבדה';
      tasks[i].push({t: t+tag, go:'#learn-'+u.n});
    });
    cs = ce;
  });
  for (let i=Sd; i<D; i++){
    const last = i===D-1, k = i-Sd;
    tasks[i].push(last ? {t:'חזרה אחרונה: דף הנוסחאות והמלכודות, ושאלות שטעיתי בהן', go:'#sheet'} :
      k%2===0 ? {t:'בוחן דמה, ואחריו כל השאלות שטעיתי בהן', go:'#practice'} : {t:'בעיות בחינה מודרכות מכל היחידות', go:'#build'});
  }
  return {days: days.map((d,i)=>({d, tasks:tasks[i]})), D, R};
}
function renderHomeV2(){
  const ready = UNITS.filter(u=>u.ready && !u.review);
  const PU = UNITS.filter(u=>!u.review); const done = PU.filter(u => S.units[u.n]).length;
  $('#stUnits').textContent = done + '/' + PU.length; $('#pgUnits').style.width = (done/PU.length*100)+'%';
  const right = QS_ALL.filter(q => S.qs[q.id] && S.qs[q.id].last===1).length;
  $('#stQs').textContent = right + '/' + QS_ALL.length; $('#pgQs').style.width = (right/QS_ALL.length*100)+'%';
  const next = ready.find(u => !S.units[u.n]) || ready[0];
  const cb = $('#continueBtn');
  const lastUnit = S.lastUnit && UNITS.find(u=>u.n===S.lastUnit && u.ready);
  if (lastUnit && !S.units[lastUnit.n]){ cb.href = '#learn-'+lastUnit.n; cb.textContent = 'להמשיך מאיפה שעצרתי: יחידה '+lastUnit.n; }
  else if (next){ cb.href = '#learn-'+next.n; cb.textContent = (done? 'להמשיך ביחידה ' : 'להתחיל ביחידה ') + next.n; }
  const inp = $('#examDate');
  let assumed = false;
  if (!S.exam){ const d = new Date(); d.setDate(d.getDate()+21); S.exam = isoDay(d); assumed = true; }
  inp.value = S.exam;
  const P2 = buildPlan(S.exam);
  const note = $('#planNote');
  note.innerHTML = P2.days.length ? ('<b>'+P2.D+'</b> ימים עד הבחינה: '+(P2.D-P2.R)+' ימי לימוד ו־'+P2.R+' ימי חזרה בסוף. '+(assumed?'לא בחרת תאריך, ולכן הנחתי 3 שבועות מהיום. שנה את התאריך למעלה.':'')) : P2.note;
  const plan = $('#plan'); plan.innerHTML = '';
  let doneDays = 0;
  P2.days.forEach(({d,tasks}) => {
    const key = isoDay(d); if (S.days[key]) doneDays++;
    const row = el('div', {class:'day'+(S.days[key]?' done':'')});
    const cbx = el('input', {type:'checkbox', 'aria-label':'סיימתי את '+fmtDay(d)}); cbx.checked = !!S.days[key];
    cbx.addEventListener('change', () => { S.days[key] = cbx.checked; save(); renderHomeV2(); });
    row.append(cbx, el('span',{class:'dn'}, fmtDay(d)), el('div',{}, tasks.map(t=>'<div class="dt"><a href="'+t.go+'">'+t.t+'</a></div>').join('')), el('span'));
    plan.append(row);
  });
  $('#stDays').textContent = doneDays+'/'+P2.days.length;
  $('#pgDays').style.width = (P2.days.length? doneDays/P2.days.length*100 : 0)+'%';
}
document.addEventListener('change', e => { if (e.target && e.target.id==='examDate' && e.target.value){ S.exam = e.target.value; save(); renderHomeV2(); } });
function unitPlaceholder(u){
  const c = el('div',{class:'stack'});
  c.innerHTML = '<div class="unit-head"><span class="eyebrow">יחידה '+u.n+' מתוך '+NU+' · שבוע '+u.w+' בסילבוס</span><h1>'+u.t+'</h1></div>'+
   (u.review ? '<div class="card stack"><h3>יחידה לחזרה בלבד</h3><p>ציינת שאת החומר הזה ('+u.s+') אתה כבר מכיר, ולכן היחידה לא נבנתה ולא נכנסת לתוכנית. הנוסחאות שלה נמצאות בדף הנוסחאות, ושאלות עליה מופיעות בתוך היחידות הבאות.</p>' : '<div class="card stack"><h3>היחידה בבנייה</h3><p>היחידה תכסה: '+u.s+'.</p><p class="muted small">בינתיים אפשר לתרגל את הנושא בתרגול ובמעבדות.</p>')+
   '<div class="row"><a class="btn primary" href="#learn-3">ליחידה 3</a><a class="btn" href="#sheet">לדף הנוסחאות</a><a class="btn" href="#practice" data-topic="'+u.n+'">לתרגול</a></div></div>';
  return c;
}
document.addEventListener('click', e => { const a = e.target.closest('[data-pbu]'); if (a) PB.u = +a.dataset.pbu; });

/* ---------- new step checks: fill-in and true/false ---------- */
function initFill(box){
  const ans = parseNum(box.dataset.ans), why = $('.twhy', box);
  const row = el('div',{class:'row'}); const inp = el('input',{class:'num', type:'text', inputmode:'decimal', 'aria-label':'התשובה שלך'});
  const chk = el('button',{class:'btn sm primary', type:'button'}, 'בדיקה'); const show = el('button',{class:'btn sm ghost', type:'button', hidden:''}, 'להראות תשובה');
  const fb = el('div',{class:'small'}); row.append(inp, chk, show); box.insertBefore(row, why); box.insertBefore(fb, why);
  let tries = 0; const base = why ? why.innerHTML : '';
  function reveal(ok){ inp.disabled = true; chk.disabled = true; show.hidden = true; fb.innerHTML = '';
    if (why){ why.innerHTML = '<span class="verdict '+(ok?'ok':'bad')+'">'+(ok?'נכון!':'התשובה:')+'</span>'+base; why.hidden = false; } }
  chk.addEventListener('click', () => {
    const v = parseNum(inp.value); if (!isFinite(v)) { fb.innerHTML = '<span class="muted">כתוב מספר.</span>'; return; }
    if (Math.abs(v-ans) < 6e-4) { inp.classList.add('ok'); reveal(true); return; }
    tries++; inp.classList.add('bad'); fb.innerHTML = '<b style="color:var(--bad)">עוד לא.</b> '+(tries>=2?'אפשר לנסות שוב, או להציג את הפתרון.':'קרא שוב את הרמז ונסה שוב.'); if (tries>=2) show.hidden = false;
  });
  inp.addEventListener('input', () => inp.classList.remove('bad'));
  inp.addEventListener('keydown', e => { if (e.key==='Enter') chk.click(); });
  show.addEventListener('click', () => { inp.value = r4(ans); reveal(false); });
}
function initTF(box){
  $$('.tfi', box).forEach(it => {
    const txt = it.innerHTML; it.innerHTML = '';
    const st = el('div',{class:'tfs'}, '<m>'+txt+'</m>'); if (/[א-ת]/.test(txt)) st.innerHTML = txt;
    const bt = el('div',{class:'tfb'}); const yes = el('button',{class:'chip', type:'button'}, 'נכון'); const no = el('button',{class:'chip', type:'button'}, 'לא נכון');
    const fb = el('div',{class:'tfw small', hidden:''});
    bt.append(yes, no); it.append(st, bt, fb);
    [[yes,'1'],[no,'0']].forEach(([b,v]) => b.addEventListener('click', () => {
      const ok = v === it.dataset.v; yes.disabled = no.disabled = true; b.classList.add(ok?'right':'wrong');
      fb.innerHTML = '<span class="verdict '+(ok?'ok':'bad')+'">'+(ok?'נכון!':'לא בדיוק.')+'</span> '+(it.dataset.why||''); fb.hidden = false;
      if (!ok){ const r = el('button',{class:'btn sm ghost', type:'button'}, 'לנסות שוב'); r.addEventListener('click', ()=>{ yes.disabled = no.disabled = false; b.classList.remove('wrong'); fb.hidden = true; }); fb.append(' ', r); }
    }));
  });
}

/* ---------- Venn diagrams (2 or 3 sets) and the 2×2 square ---------- */
let vennSeq = 0;
const VG = {
  2:{c:[[135,118,74],[225,118,74]], lab:[[95,40],[265,40]], anc:{'11':[180,118],'10':[100,118],'01':[260,118],'00':[322,205]}},
  3:{c:[[148,96,64],[212,96,64],[180,152,64]], lab:[[88,34],[272,34],[180,226]], anc:{'100':[118,78],'010':[242,78],'001':[180,190],'110':[180,70],'101':[146,138],'011':[214,138],'111':[180,112],'000':[328,206]}}
};
function codesOf(n){ return n===2 ? ['11','10','01','00'] : ['111','110','101','011','100','010','001','000']; }
function vennSVG(n, shaded, labels, opts={}){
  const g = VG[n], id = 'vm'+(vennSeq++);
  let defs = '';
  g.c.forEach(([x,y,r],i) => {
    defs += '<mask id="'+id+'i'+i+'"><rect x="0" y="0" width="360" height="240" fill="black"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="white"/></mask>';
    defs += '<mask id="'+id+'o'+i+'"><rect x="0" y="0" width="360" height="240" fill="white"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="black"/></mask>';
  });
  let sh = '';
  shaded.forEach(code => {
    let inner = '<rect x="8" y="8" width="344" height="'+(n===3?226:224)+'" class="vsh"/>';
    for (let i=code.length-1; i>=0; i--) inner = '<g mask="url(#'+id+(code[i]==='1'?'i':'o')+i+')">'+inner+'</g>';
    sh += inner;
  });
  let s = '<svg class="fig venn" viewBox="0 0 360 240" role="img" aria-label="דיאגרמת ון"><defs>'+defs+'</defs>';
  s += '<rect x="8" y="8" width="344" height="'+(n===3?226:224)+'" rx="6" class="vom"/>' + sh;
  g.c.forEach(([x,y,r]) => { s += '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="vc"/>'; });
  g.c.forEach((c,i) => { s += '<text class="vlab" x="'+g.lab[i][0]+'" y="'+g.lab[i][1]+'" text-anchor="middle">'+labels[i]+'</text>'; });
  s += '<text class="vlab om" x="22" y="30">Ω</text>';
  if (opts.items) Object.keys(opts.items).forEach(code => { const [x,y] = g.anc[code]; s += '<text class="vitem" x="'+x+'" y="'+(y+5)+'" text-anchor="middle">'+opts.items[code]+'</text>'; });
  return s + '</svg>';
}
function vennHit(n, svg, ev){
  const r = svg.getBoundingClientRect(); const x = (ev.clientX - r.left) / r.width * 360, y = (ev.clientY - r.top) / r.height * 240;
  if (x<8||x>352||y<8||y>234) return null;
  return VG[n].c.map(([cx,cy,rr]) => ((x-cx)**2+(y-cy)**2 <= rr*rr) ? '1' : '0').join('');
}
function regionWords(code, labels){
  const ins = [], outs = []; code.split('').forEach((b,i) => (b==='1'?ins:outs).push(labels[i]));
  if (!ins.length) return 'מחוץ לכל העיגולים';
  return (ins.length===labels.length ? 'בכולם' : 'ב־'+ins.join(' וב־')+(outs.length?' בלבד':''));
}
function shadeCheckFeedback(want, got, labels){
  const miss = want.filter(c=>!got.includes(c)), extra = got.filter(c=>!want.includes(c));
  if (!miss.length && !extra.length) return null;
  let t = [];
  if (miss.length) t.push('חסר: '+miss.map(c=>regionWords(c,labels)).join('; '));
  if (extra.length) t.push('מיותר: '+extra.map(c=>regionWords(c,labels)).join('; '));
  return t.join('. ')+'.';
}
function initVennQ(box){
  const n = +box.dataset.n, labels = (box.dataset.labels || (n===2?'A,B':'A,B,C')).split(','), want = box.dataset.ans.split(',');
  let got = [];
  const fig = el('div',{class:'vwrap'}); const row = el('div',{class:'row', style:'justify-content:center'});
  const chk = el('button',{class:'btn sm primary', type:'button'}, 'בדיקה'); const clr = el('button',{class:'btn sm ghost', type:'button'}, 'ניקוי'); const show = el('button',{class:'btn sm ghost', type:'button', hidden:''}, 'להראות');
  const fb = el('div',{class:'small'}); row.append(chk, clr, show);
  box.classList.add('try'); box.prepend(el('p',{class:'tq'}, 'סמן את <m>'+box.dataset.name+'</m>. לחץ על אזורים בתוך המלבן.')); box.append(fig, row, fb);
  let tries = 0, locked = false;
  function draw(){ fig.innerHTML = vennSVG(n, got, labels); const svg = $('svg', fig);
    svg.addEventListener('click', ev => { if (locked) return; const c = vennHit(n, svg, ev); if (!c) return; got = got.includes(c) ? got.filter(x=>x!==c) : got.concat([c]); fb.innerHTML=''; draw(); }); }
  chk.addEventListener('click', () => { const f = shadeCheckFeedback(want, got, labels);
    if (!f){ locked = true; fb.innerHTML = '<span class="verdict ok">נכון!</span> סימנת בדיוק את <m>'+box.dataset.name+'</m>.'+(box.dataset.after?' '+box.dataset.after:''); chk.disabled = clr.disabled = true; show.hidden = true; }
    else { tries++; fb.innerHTML = '<span class="verdict bad">עוד לא.</span> '+f; if (tries>=2) show.hidden = false; } });
  clr.addEventListener('click', () => { got = []; fb.innerHTML=''; draw(); });
  show.addEventListener('click', () => { got = want.slice(); locked = true; draw(); fb.innerHTML = 'אלה האזורים של <m>'+box.dataset.name+'</m>: '+want.map(c=>regionWords(c,labels)).join('; ')+'.'; chk.disabled = clr.disabled = true; show.hidden = true; });
  draw();
}
const E2 = [
  ['A','A','A מתרחש',c=>c[0]==='1'],['B','B','B מתרחש',c=>c[1]==='1'],
  ['A ∪ B','איחוד','לפחות אחד מהם',c=>c.includes('1')],['A ∩ B','חיתוך','שניהם',c=>c==='11'],
  ['Ā','משלים','A לא מתרחש',c=>c[0]==='0'],['A ∖ B','הפרש','A ולא B',c=>c==='10'],['B ∖ A','הפרש','B ולא A',c=>c==='01'],
  ['(A ∪ B)‾ = Ā ∩ B̄','דה־מורגן','אף אחד מהם',c=>c==='00'],['(A ∩ B)‾ = Ā ∪ B̄','דה־מורגן','לא שניהם',c=>c!=='11'],
  ['(A ∩ B̄) ∪ (Ā ∩ B)','בדיוק אחד','בדיוק אחד מהם',c=>c==='10'||c==='01']
];
const E3 = [
  ['A ∪ B ∪ C','איחוד','לפחות אחד',c=>c.includes('1')],['A ∩ B ∩ C','חיתוך','שלושתם',c=>c==='111'],
  ['A ∩ B̄ ∩ C̄','רק A','A בלבד',c=>c==='100'],['(A ∪ B) ∩ C','פילוג','C, וגם A או B',c=>c[2]==='1'&&(c[0]==='1'||c[1]==='1')],
  ['A ∪ (B ∩ C)','סוגריים אחרים','A, או גם B וגם C',c=>c[0]==='1'||(c[1]==='1'&&c[2]==='1')],
  ['(A ∪ B ∪ C)‾','דה־מורגן','אף אחד',c=>c==='000'],['בדיוק אחד','בדיוק אחד','בדיוק אחד מהשלושה',c=>c.split('1').length===2],
  ['בדיוק שניים','בדיוק שניים','בדיוק שניים מהשלושה',c=>c.split('1').length===3]
];
function initVennShow(box){
  const A = box.dataset.a.split(','), B = box.dataset.b.split(','), O = box.dataset.omega.split(',');
  const codeOf = w => (A.includes(w)?'1':'0')+(B.includes(w)?'1':'0');
  const items = {}; codesOf(2).forEach(c => items[c] = O.filter(w=>codeOf(w)===c).join(' '));
  const chips = el('div',{class:'row'}); const fig = el('div',{class:'vwrap'}); const out = el('div',{class:'verd info'});
  box.append(chips, fig, out);
  const list = E2.slice(0,8);
  function pick(i){ const [sym,, words, f] = list[i]; const sh = codesOf(2).filter(f);
    fig.innerHTML = vennSVG(2, sh, ['A','B'], {items});
    const els = O.filter(w=>f(codeOf(w)));
    out.innerHTML = '<m>'+sym+'</m>: '+words+' = <m>{'+els.join(',')+'}</m>';
    $$('.chip',chips).forEach((c,j)=>c.setAttribute('aria-pressed',String(i===j))); }
  list.forEach((e,i) => { const b = el('button',{class:'chip', type:'button'}, '<m>'+e[0].split(' =')[0]+'</m>'); b.addEventListener('click',()=>pick(i)); chips.append(b); });
  pick(2);
}
function initSq2Q(box){
  const want = box.dataset.ans.split(','); let got = []; let locked = false;
  box.classList.add('try'); box.prepend(el('p',{class:'tq'}, 'לחץ על התאים של <m>'+box.dataset.name+'</m>:'));
  const grid = el('div',{class:'sq2'}); const row = el('div',{class:'row', style:'justify-content:center'});
  const chk = el('button',{class:'btn sm primary', type:'button'}, 'בדיקה'); const clr = el('button',{class:'btn sm ghost', type:'button'}, 'ניקוי');
  const fb = el('div',{class:'small'}); row.append(chk, clr); box.append(grid, row, fb);
  const cellName = {'11':'A ∩ B','01':'Ā ∩ B','10':'A ∩ B̄','00':'Ā ∩ B̄'};
  function draw(){
    grid.innerHTML = '<span></span><b><m>A</m></b><b><m>Ā</m></b><b><m>B</m></b>'+['11','01'].map(c=>'<button type="button" class="c'+(got.includes(c)?' on':'')+'" data-c="'+c+'"><m>'+cellName[c]+'</m></button>').join('')+
      '<b><m>B̄</m></b>'+['10','00'].map(c=>'<button type="button" class="c'+(got.includes(c)?' on':'')+'" data-c="'+c+'"><m>'+cellName[c]+'</m></button>').join('');
    $$('button.c', grid).forEach(b => b.addEventListener('click', () => { if (locked) return; const c = b.dataset.c; got = got.includes(c) ? got.filter(x=>x!==c) : got.concat([c]); fb.innerHTML=''; draw(); }));
  }
  chk.addEventListener('click', () => {
    const miss = want.filter(c=>!got.includes(c)), extra = got.filter(c=>!want.includes(c));
    if (!miss.length && !extra.length){ locked = true; chk.disabled = clr.disabled = true; fb.innerHTML = '<span class="verdict ok">נכון!</span> '+(box.dataset.after||''); }
    else fb.innerHTML = '<span class="verdict bad">עוד לא.</span> '+(miss.length?'חסר: <m>'+miss.map(c=>cellName[c]).join(', ')+'</m>. ':'')+(extra.length?'מיותר: <m>'+extra.map(c=>cellName[c]).join(', ')+'</m>.':'');
  });
  clr.addEventListener('click', () => { got = []; fb.innerHTML=''; draw(); });
  draw();
}

/* ---------- Venn lab ---------- */
const VL = {mode:'show', n:2, i:2, got:[], q:null};
function drawVennLab(){
  const box = $('#vlBox'); if (!box) return;
  $$('#vlMode .chip').forEach(c=>c.setAttribute('aria-pressed', String(c.dataset.vm===VL.mode)));
  $$('#vlN .chip').forEach(c=>c.setAttribute('aria-pressed', String(+c.dataset.vn===VL.n)));
  const L = VL.n===2 ? E2 : E3, labels = VL.n===2 ? ['A','B'] : ['A','B','C'];
  const ex = $('#vlExprs'); ex.innerHTML = '';
  if (VL.mode==='show'){
    if (VL.i >= L.length) VL.i = 0;
    L.forEach((e,i) => { const b = el('button',{class:'chip', type:'button', 'aria-pressed':String(i===VL.i)}, e[0].match(/[א-ת]/)?e[0]:'<m>'+e[0]+'</m>'); b.addEventListener('click',()=>{VL.i=i; drawVennLab();}); ex.append(b); });
    const [sym, name, words, f] = L[VL.i]; const sh = codesOf(VL.n).filter(f);
    const sq = VL.n===2 ? '<div class="sq2 static" aria-label="הריבוע 2×2"><span></span><b><m>A</m></b><b><m>Ā</m></b><b><m>B</m></b>'+['11','01'].map(c=>'<span class="c'+(sh.includes(c)?' on':'')+'"><m>'+({'11':'A ∩ B','01':'Ā ∩ B'})[c]+'</m></span>').join('')+'<b><m>B̄</m></b>'+['10','00'].map(c=>'<span class="c'+(sh.includes(c)?' on':'')+'"><m>'+({'10':'A ∩ B̄','00':'Ā ∩ B̄'})[c]+'</m></span>').join('')+'</div>' : '';
    box.innerHTML = '<div class="figs2" style="align-items:center"><div class="vwrap big">'+vennSVG(VL.n, sh, labels)+'</div>'+sq+'</div><div class="verd info"><b>'+name+'</b> · '+(sym.match(/[א-ת]/)?'':'<m>'+sym+'</m> · ')+words+'. האזורים: '+sh.map(c=>regionWords(c,labels)).join('; ')+'.</div>';
  } else {
    if (!VL.q || VL.q.n!==VL.n){ VL.q = {n:VL.n, e: L[Math.floor(Math.random()*L.length)]}; VL.got = []; VL.done = false; }
    const [sym, name, words, f] = VL.q.e; const want = codesOf(VL.n).filter(f);
    box.innerHTML = '<div class="trainer-q">סמן: '+(sym.match(/[א-ת]/)?sym:'<m>'+sym+'</m>')+' <span class="small muted">('+words+')</span></div><div class="vwrap big"></div><div class="row" style="justify-content:center"><button class="btn sm primary" id="vlChk" type="button">בדיקה</button><button class="btn sm ghost" id="vlNew" type="button">ביטוי חדש</button></div><div id="vlFb" class="small" style="text-align:center"></div>';
    const fig = $('.vwrap', box);
    const redraw = () => { fig.innerHTML = vennSVG(VL.n, VL.got, labels); const svg = $('svg', fig);
      svg.addEventListener('click', ev => { if (VL.done) return; const c = vennHit(VL.n, svg, ev); if (!c) return; VL.got = VL.got.includes(c) ? VL.got.filter(x=>x!==c) : VL.got.concat([c]); $('#vlFb').innerHTML=''; redraw(); }); };
    redraw();
    $('#vlChk').addEventListener('click', () => { const fbk = shadeCheckFeedback(want, VL.got, labels); if (!fbk){ VL.done = true; $('#vlFb').innerHTML = '<span class="verdict ok">נכון!</span>'; } else $('#vlFb').innerHTML = '<span class="verdict bad">עוד לא.</span> '+fbk; });
    $('#vlNew').addEventListener('click', () => { VL.q = null; drawVennLab(); });
  }
}
$$('#vlMode .chip').forEach(c => c.addEventListener('click', () => { VL.mode = c.dataset.vm; VL.q = null; drawVennLab(); }));
$$('#vlN .chip').forEach(c => c.addEventListener('click', () => { VL.n = +c.dataset.vn; VL.i = 2; VL.q = null; drawVennLab(); }));

/* ---------- guided problem builder ---------- */
const PB = {u:0};
function renderBuild(){
  const f = $('#pbFilter'); f.innerHTML = '';
  const mk = (u,l) => { const b = el('button',{class:'chip', type:'button', 'aria-pressed':String(PB.u===u)}, l); b.addEventListener('click',()=>{PB.u=u; renderBuild();}); f.append(b); };
  mk(0,'הכל ('+PROBS.length+')'); UNITS.filter(u=>PROBS.some(p=>p.u===u.n)).forEach(u => mk(u.n, 'יחידה '+u.n+' ('+PROBS.filter(p=>p.u===u.n).length+')'));
  const list = $('#pbList'); list.innerHTML = '';
  PROBS.filter(p=>!PB.u||p.u===PB.u).forEach(p => list.append(problemCard(p)));
  if (!list.childElementCount) list.append(el('div',{class:'card'}, '<p class="muted">עוד אין בעיות ליחידה הזו.</p>'));
}
function problemCard(p){
  const c = el('div',{class:'card proof pb'});
  let k = Math.min(p.steps.length, (S.pb[p.id]||0));
  function draw(){
    const done = k >= p.steps.length;
    let h = '<div class="row" style="justify-content:space-between"><span class="eyebrow"><span class="exnum">'+p.src+'</span> · יחידה '+p.u+'</span>'+(done?'<span class="badge ok">✓ פתור</span>':'<span class="badge todo">שלב '+(k+1)+' מתוך '+p.steps.length+'</span>')+'</div>';
    h += '<h3>'+p.title+'</h3><div class="stmt">'+p.s+'</div>';
    if (k>0) h += '<div class="solbox"><span class="lab">הפתרון עד עכשיו</span><ol>'+p.steps.slice(0,k).map(s=>'<li>'+s.w+'</li>').join('')+'</ol></div>';
    c.innerHTML = h;
    if (!done){
      const st = p.steps[k]; const q = el('div',{class:'q'}); q.append(el('div',{class:'qt'}, '<b>שלב '+(k+1)+':</b> '+st.q));
      const opts = el('div',{class:'opts'}); const fb = el('div');
      const L = ['א','ב','ג','ד'];
      (st._o || (st._o = shuffle(st.o.map((_,i)=>i)))).forEach((oi,j) => {
        const [txt, ok, why] = st.o[oi];
        const b = el('button',{class:'opt', type:'button'}, '<span class="k">'+L[j]+'</span><span>'+txt+'</span>');
        b.addEventListener('click', () => {
          if (ok){ $$('.opt',opts).forEach(x=>x.disabled=true); b.classList.add('right'); fb.innerHTML = '<div class="explain"><span class="verdict ok">נכון!</span><span>'+why+'</span></div>';
            const nb = el('button',{class:'btn primary sm', type:'button'}, k+1<p.steps.length?'לשלב הבא ←':'לסיום ←'); nb.addEventListener('click',()=>{ k++; S.pb[p.id]=k; save(); draw(); }); fb.append(nb); }
          else { b.classList.add('wrong'); b.disabled = true; fb.innerHTML = '<div class="explain"><span class="verdict bad">לא זה.</span><span>'+why+'</span><span class="small muted">נסה אפשרות אחרת.</span></div>'; }
        });
        opts.append(b);
      });
      q.append(opts, fb); c.append(q);
    } else {
      const r = el('button',{class:'btn sm ghost', type:'button'}, 'לפתור שוב מההתחלה'); r.addEventListener('click',()=>{ k=0; S.pb[p.id]=0; save(); p.steps.forEach(s=>delete s._o); draw(); }); c.append(r);
    }
  }
  draw(); return c;
}

document.addEventListener('click', e => { if (e.target && e.target.id==='printBtn'){ try { window.print(); } catch(err){} } });

/* ---------- tree & Bayes lab ---------- */
const TREE_P = {
  test:{b:'בדיקה חיובית', rows:[['חולה','0.001','0.95'],['בריא','0.999','0.05']]},
  fac:{b:'ממשיך לתואר שני', rows:[['משפטים','0.5','0.2'],['מנהל עסקים','0.4','0.3'],['כלכלה','0.1','0.25']]},
  heat:{b:'הפסקת חשמל', rows:[['שרב','0.1','0.8'],['רגיל','0.9','0.1']]},
  mc:{b:'עונה נכון', rows:[['יודע','0.6','1'],['מנחש','0.4','1/4']]}
};
let TR = JSON.parse(JSON.stringify(TREE_P.test));
function setTree(k){ TR = JSON.parse(JSON.stringify(TREE_P[k])); renderTreeRows(); drawTree(); }
function renderTreeRows(){
  const tb = $('#tRows'); tb.innerHTML = ''; $('#tBname').value = TR.b;
  TR.rows.forEach((r,i) => { const tr = el('tr');
    r.forEach((v,j) => { const td = el('td'); const inp = el('input',{type:'text', value:v, 'aria-label':['שם התרחיש','הסתברות התרחיש','הסתברות B בתרחיש'][j]+' '+(i+1)}); if (j===0){ inp.style.direction='rtl'; inp.style.textAlign='right'; }
      inp.addEventListener('input', () => { r[j] = inp.value; drawTree(); }); td.append(inp); tr.append(td); });
    tb.append(tr); });
}
function drawTree(){
  const svg = $('#tSvg'); if (!svg) return;
  const rows = TR.rows.map(r => ({n:r[0]||'?', p:parseNum(r[1]), q:parseNum(r[2])}));
  const bad = rows.some(r => !(r.p>=0 && r.p<=1) || !(r.q>=0 && r.q<=1));
  const sp = rows.reduce((s,r)=>s+(isFinite(r.p)?r.p:0),0);
  const chk = $('#tCheck');
  if (bad){ chk.innerHTML = '<div class="verd bad">כל הסתברות צריכה להיות מספר בין 0 ל־1 (אפשר גם שבר כמו 1/4).</div>'; svg.innerHTML=''; $('#tOut').innerHTML=''; return; }
  chk.innerHTML = Math.abs(sp-1)<1e-9 ? '<div class="verd ok">✓ התרחישים הם חלוקה: <bdi>'+rows.map(r=>r4(r.p)).join(' + ')+' = 1</bdi></div>' : '<div class="verd bad">סכום הסתברויות התרחישים הוא <bdi>'+r4(sp)+'</bdi> ולא 1. בהסתברות שלמה התרחישים חייבים להיות חלוקה: חסר תרחיש, או שתרחישים חופפים.</div>';
  const B = TR.b = $('#tBname').value || 'B';
  const n = rows.length, H = 70 + n*90, W = 640; svg.setAttribute('viewBox','0 0 '+W+' '+H);
  let s = ''; const x0 = 30, x1 = 230, x2 = 430, y0 = H/2;
  s += '<circle cx="'+x0+'" cy="'+y0+'" r="6" class="tnode"/>';
  rows.forEach((r,i) => {
    const y1 = 45 + i*90 + 22;
    s += '<line x1="'+x0+'" y1="'+y0+'" x2="'+x1+'" y2="'+y1+'" class="tedge"/><text class="tp" x="'+((x0+x1)/2)+'" y="'+((y0+y1)/2-6)+'" text-anchor="middle">'+r4(r.p)+'</text>';
    s += '<text class="tn" x="'+(x1+10)+'" y="'+(y1+4)+'">'+r.n+'</text><circle cx="'+x1+'" cy="'+y1+'" r="5" class="tnode"/>';
    [[r.q,B,-22,true],[1-r.q,'לא '+B,22,false]].forEach(([pq,lab,dy,hit]) => {
      const y2 = y1+dy; const xs = x1+80;
      s += '<line x1="'+xs+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="tedge'+(hit?' hit':'')+'"/><text class="tp" x="'+((xs+x2)/2)+'" y="'+((y1+y2)/2-5)+'" text-anchor="middle">'+r4(pq)+'</text>';
      s += '<text class="tn'+(hit?' hit':'')+'" x="'+(x2+8)+'" y="'+(y2+4)+'">'+lab+'</text><text class="tprod'+(hit?' hit':'')+'" x="'+(W-8)+'" y="'+(y2+4)+'" text-anchor="end">'+r4(r.p*pq)+'</text>';
    });
  });
  svg.innerHTML = s;
  const pb = rows.reduce((s,r)=>s+r.p*r.q,0);
  let o = '<h3>הסתברות שלמה</h3><p class="small">B = '+B+'</p><p class="mb">Pr(B) = '+rows.map(r=>r4(r.q)+'·'+r4(r.p)).join(' + ')+' = '+r4(pb)+'</p>';
  if (pb>0){ o += '<h3>בייס: בהינתן ש־'+B+' קרה</h3><div class="tbl-wrap"><table><thead><tr><th>תרחיש</th><th>לפני: <m>Pr(Aᵢ)</m></th><th>המסלול</th><th>אחרי: <m>Pr(Aᵢ|B)</m></th></tr></thead><tbody>'+
    rows.map(r=>'<tr><td>'+r.n+'</td><td class="n">'+r4(r.p)+'</td><td class="n">'+r4(r.p*r.q)+'</td><td class="n"><b>'+r4(r.p*r.q/pb)+'</b></td></tr>').join('')+'</tbody></table></div>';
    const up = rows.map(r=>({n:r.n, d:r.p*r.q/pb - r.p})).sort((a,b)=>b.d-a.d)[0];
    o += '<p class="small">המידע ש־'+B+' קרה העלה הכי הרבה את הסיכוי לתרחיש ״'+up.n+'״. בכל שורה: המסלול חלקי <bdi>'+r4(pb)+'</bdi>.</p>'; }
  $('#tOut').innerHTML = o;
}
$$('[data-tp]').forEach(b => b.addEventListener('click', () => setTree(b.dataset.tp)));
$('#tBname') && $('#tBname').addEventListener('input', drawTree);
renderTreeRows();
