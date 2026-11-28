
/* ---------- storage ---------- */
const KEY = 'stats-course-v2';
let S = {units:{}, days:{}, qs:{}, ex:{}, prog:{}, pb:{}, ftBest:0, exam:''};
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch(e){}
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }

const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
function el(tag, attrs={}, html=''){ const e=document.createElement(tag); for(const k in attrs){ if(k==='class') e.className=attrs[k]; else e.setAttribute(k, attrs[k]); } if(html) e.innerHTML=html; return e; }
const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; };
const NU = UNITS.length;
const QS_ALL = QN.concat(QS);

/* ---------- numbers & distributions ---------- */
function r4(v){ let s=(Math.round(v*10000)/10000).toFixed(4).replace(/\.?0+$/,''); if (s==='-0') s='0'; return s.replace(/^-/,'−'); }
function parseNum(s){ s=String(s).trim().replace(/−/g,'-').replace(',', '.'); if (!s) return NaN; if (s.includes('/')){ const [a,b]=s.split('/'); const x=+a, y=+b; return (isFinite(x)&&isFinite(y)&&y!==0)? x/y : NaN; } return s==='' ? NaN : +s; }
function parseDist(str){ return str.split(',').map(t=>{ const i=t.lastIndexOf(':'); return [parseNum(t.slice(0,i)), parseNum(t.slice(i+1))]; }).sort((a,b)=>a[0]-b[0]); }
const mean = d => d.reduce((s,[x,p])=>s+x*p,0);
const ex2 = d => d.reduce((s,[x,p])=>s+x*x*p,0);
const vari = d => Math.max(0, ex2(d)-mean(d)**2);
const Fat = (d,x) => Math.min(1, d.reduce((s,[k,p])=> k<=x+1e-9 ? s+p : s, 0));
const PRESETS = {
  coins: '0:1/8,1:3/8,2:3/8,3:1/8',
  die: '1:1/6,2:1/6,3:1/6,4:1/6,5:1/6,6:1/6',
  max: '1:1/36,2:3/36,3:5/36,4:7/36,5:9/36,6:11/36',
  tix: '0:0.1,5:0.4,10:0.1,15:0.2,20:0.2',
  stock: '-7:0.05,-2:0.2,8:0.5,10:0.15,15:0.1'
};
function gcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){ [a,b]=[b,a%b]; } return a||1; }
function frac(n,d){ const g=gcd(n,d); return [n/g, d/g]; }
function fstr([n,d]){ return d===1 ? String(n) : n+'/'+d; }

/* ---------- chart helpers (SVG strings, real viewBox) ---------- */
function niceStep(range, target){ const raw = range/target; const pw = 10**Math.floor(Math.log10(raw)); const m = raw/pw; return (m<1.5?1:m<3.5?2:m<7.5?5:10)*pw; }
function frame(W,H,P,x0,x1,y0,y1,xt,yt,xl,yl){
  const [L,R,T,B] = P;
  const sx = v => L+(v-x0)/(x1-x0)*(W-L-R), sy = v => H-B-(v-y0)/(y1-y0)*(H-T-B);
  let g = '';
  yt.forEach(v => { g += '<line class="grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+sy(v)+'" y2="'+sy(v)+'"/><text x="'+(L-6)+'" y="'+(sy(v)+3.5)+'" text-anchor="end">'+r4(v)+'</text>'; });
  xt.forEach(v => { g += '<text x="'+sx(v)+'" y="'+(H-B+15)+'" text-anchor="middle">'+r4(v)+'</text>'; });
  g += '<line class="axis" x1="'+L+'" x2="'+(W-R)+'" y1="'+sy(y0)+'" y2="'+sy(y0)+'"/><line class="axis" x1="'+L+'" x2="'+L+'" y1="'+T+'" y2="'+(H-B)+'"/>';
  if (xl) g += '<text class="ax" x="'+(W-R)+'" y="'+(H-B+30)+'" text-anchor="end">'+xl+'</text>';
  if (yl) g += '<text class="ax" x="'+L+'" y="'+(T-9)+'" text-anchor="start">'+yl+'</text>';
  return {sx, sy, g};
}
function xticks(d){ if (d.length<=9) return d.map(e=>e[0]); const st=Math.ceil(d.length/8); return d.filter((e,i)=>i%st===0).map(e=>e[0]); }
function pmfSVG(d, o={}){
  const W=o.W||420, H=(o.H||230)+(o.mean?18:0);
  const lo = o.lo!=null ? o.lo : d[0][0]-1, hi = o.hi!=null ? o.hi : d[d.length-1][0]+1;
  const pmax = Math.max(...d.map(e=>e[1]), .01); const ys = niceStep(pmax*1.15, 4); const ytop = Math.ceil(pmax*1.15/ys)*ys;
  const yt=[]; for (let v=0; v<=ytop+1e-9; v+=ys) yt.push(+v.toFixed(6));
  const f = frame(W,H,[44,14,26,o.mean?58:40],lo,hi,0,ytop,xticks(d),yt,'k','p(k)');
  const gaps = d.slice(1).map((e,i)=>e[0]-d[i][0]); const gap = Math.min(...gaps.concat([2]));
  const bw = Math.min(30, Math.max(6, (f.sx(lo+gap)-f.sx(lo))*.55));
  let s = f.g;
  d.forEach(([k,p]) => {
    const on = o.x==null || k <= o.x+1e-9; const y = f.sy(p);
    s += '<rect class="bar'+(on?'':' off')+'" x="'+(f.sx(k)-bw/2)+'" y="'+y+'" width="'+bw+'" height="'+(f.sy(0)-y)+'" rx="1.5"/>';
    if (d.length<=8) s += '<text class="bl" x="'+f.sx(k)+'" y="'+(y-5)+'" text-anchor="middle">'+r4(p).replace(/^0\./,'.')+'</text>';
  });
  if (o.x!=null) s += '<line class="guide" x1="'+f.sx(o.x)+'" x2="'+f.sx(o.x)+'" y1="26" y2="'+(H-40)+'"/>';
  if (o.mean){ const m = mean(d), X = f.sx(m), Y = f.sy(0);
    s += '<path class="fulcrum" d="M'+X+' '+(Y+20)+' l-7 12 h14 z"/><text class="mean" x="'+X+'" y="'+(Y+46)+'" text-anchor="middle">μ='+r4(m)+'</text>'; }
  return '<svg class="fig" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="פונקציית הסתברות">'+s+'</svg>';
}
function cdfSVG(d, x, o={}){
  const W=o.W||420, H=o.H||230, lo=d[0][0]-1, hi=d[d.length-1][0]+1;
  const f = frame(W,H,[44,14,26,40],lo,hi,0,1,xticks(d),[0,.25,.5,.75,1],'t','F(t)');
  let s = f.g, cum = 0; const pts = [[lo,0]]; d.forEach(([k,p]) => { cum += p; pts.push([k, Math.min(1,cum)]); });
  for (let i=0;i<pts.length;i++){
    const [a,v] = pts[i]; const b = i+1<pts.length ? pts[i+1][0] : hi;
    s += '<line class="step" x1="'+f.sx(a)+'" x2="'+f.sx(b)+'" y1="'+f.sy(v)+'" y2="'+f.sy(v)+'"/>';
    if (i+1<pts.length) s += '<line class="jump" x1="'+f.sx(b)+'" x2="'+f.sx(b)+'" y1="'+f.sy(v)+'" y2="'+f.sy(pts[i+1][1])+'"/><circle class="op" cx="'+f.sx(b)+'" cy="'+f.sy(v)+'" r="3.6"/>';
    if (i>0) s += '<circle class="cl" cx="'+f.sx(a)+'" cy="'+f.sy(v)+'" r="3.8"/>';
  }
  if (x!=null){ const Fx = Fat(d,x); s += '<line class="guide" x1="'+f.sx(x)+'" x2="'+f.sx(x)+'" y1="'+f.sy(0)+'" y2="'+f.sy(Fx)+'"/><circle class="mk" cx="'+f.sx(x)+'" cy="'+f.sy(Fx)+'" r="5"/>';
    const lx = Math.min(f.sx(x)+8, W-60); s += '<text class="mk" x="'+lx+'" y="'+Math.max(f.sy(Fx)-8, 36)+'">'+r4(Fx)+'</text>'; }
  return '<svg class="fig" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="הפונקציה המצטברת">'+s+'</svg>';
}

/* ---------- router ---------- */
const VIEWS = ['home','learn','unit','labs','practice','build','ex','sheet'];
function route(){
  let h = (location.hash || '#home').slice(1);
  let view = h, unit = null;
  const m = h.match(/^learn-(\d+)$/);
  if (m) { view = 'unit'; unit = +m[1]; }
  if (!VIEWS.includes(view)) view = 'home';
  VIEWS.forEach(v => { const s = $('#v-'+v); if (s) s.hidden = (v !== view); });
  $$('.tabs a').forEach(a => {
    const on = a.dataset.v === view || (view==='unit' && a.dataset.v==='learn');
    if (on) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
  if (view==='home') renderHome();
  if (view==='learn') renderUnitList();
  if (view==='unit') renderUnit(unit);
  if (view==='practice') renderPractice();
  if (view==='ex') renderEx();
  if (view==='build') renderBuild();
  if (view==='sheet') renderSheet();
  if (view==='labs') { if (pendingLab) { showLab(pendingLab); pendingLab=null; } }
  window.scrollTo(0,0);
}
let pendingLab = null;
document.addEventListener('click', e => {
  const a = e.target.closest('[data-golab]');
  if (a) { pendingLab = a.dataset.golab; if (location.hash==='#labs'){ showLab(pendingLab); pendingLab=null; } }
});
window.addEventListener('hashchange', route);

/* ---------- home ---------- */
function renderHome(){ renderHomeV2(); }

/* ---------- units: lesson engine ---------- */
function unitSteps(n){ const t = $('#unit-'+n); return t ? t.content.querySelectorAll('.step').length : 0; }
function renderUnitList(){
  const list = $('#unitList'); list.innerHTML='';
  UNITS.forEach(u => {
    const N = unitSteps(u.n), k = Math.min(N, S.prog[u.n]||0);
    const a = el('a', {class:'unit-row', href:'#learn-'+u.n});
    const badge = u.review ? '<span class="badge ok">מוכר לך · חזרה רשות</span>' : !u.ready ? '<span class="badge todo">בבנייה</span>' : S.units[u.n] ? '<span class="badge ok">✓ הושלם</span>' : k>0 ? '<span class="badge todo">צעד '+k+' מתוך '+N+'</span>' : '<span class="badge todo">'+N+' צעדים</span>';
    a.innerHTML = '<span class="n">'+u.n+'</span><span><div class="t">'+u.t+(u.weak?' <span class="badge todo" title="נקודת חולשה: יותר צעדים ושאלות">★</span>':'')+'</div><div class="s">שבוע '+u.w+' · '+u.s+'</div></span>' + badge;
    list.append(a);
  });
}
function renderUnit(n){
  const u = UNITS.find(x=>x.n===n); const v = $('#v-unit'); v.innerHTML='';
  if (!u) { location.hash = '#learn'; return; }
  if (!u.ready || !$('#unit-'+n)) { v.append(unitPlaceholder(u)); return; }
  const frag = $('#unit-'+n).content.cloneNode(true);
  const steps = Array.from(frag.querySelectorAll('.step'));
  const intro = frag.querySelector('.intro');
  const N = steps.length;
  let k = S.units[n] ? N : Math.max(1, Math.min(N, S.prog[n]||1));
  if (!S.prog[n]) { S.prog[n] = 1; }
  S.lastUnit = n; save();

  const wrap = el('article', {class:'unit'});
  const head = el('div',{class:'unit-head'}, '<span class="eyebrow">יחידה '+n+' מתוך '+NU+' · שבוע '+u.w+' בסילבוס · '+N+' צעדים</span><h1>'+u.t+'</h1>');
  if (intro) head.append(intro);
  const prog = el('div',{class:'lprog'}, '<div class="progress"><i></i></div><span class="small muted"></span>');
  head.append(prog);
  wrap.append(head);

  const list = el('div',{class:'steps-list'});
  const cards = steps.map((s,i) => {
    const c = el('section',{class:'card lstep', id:'u'+n+'s'+(i+1)});
    c.innerHTML = '<div class="lstep-h"><span class="lstep-n">'+(i+1)+'</span><h2>'+(s.dataset.t||'')+'</h2></div>';
    const body = el('div',{class:'lstep-b'}); while (s.firstChild) body.append(s.firstChild); c.append(body);
    c.hidden = i >= k; list.append(c); return c;
  });
  wrap.append(list);

  const ctrl = el('div',{class:'lctrl'});
  const nextBtn = el('button',{class:'btn primary', type:'button'}, '');
  const allBtn = el('button',{class:'btn ghost sm', type:'button'}, 'להציג את כל הצעדים');
  ctrl.append(nextBtn, allBtn);
  wrap.append(ctrl);

  const end = el('div',{class:'stack'});
  const qc = el('div',{class:'card stack'}, '<h2>בדיקה מהירה</h2><p class="muted small">שלוש שאלות על כל היחידה. ההסבר מופיע מיד אחרי התשובה.</p>');
  const pool = QS_ALL.filter(q=>q.u===n);
  pool.slice(0,3).forEach(q => { const c = el('div',{class:'box'}); c.append(questionEl(q)); qc.append(c); });
  if (pool.length > 3) qc.append(el('a',{href:'#practice', class:'small', 'data-topic':String(n)}, 'עוד '+(pool.length-3)+' שאלות על היחידה בתרגול ←'));
  if (PROBS.some(p=>p.u===n)) qc.append(el('a',{href:'#build', class:'small', 'data-pbu':String(n)}, 'בעיות בחינה מודרכות על היחידה ←'));
  if (u.lab) qc.append(el('a',{href:'#labs', class:'small', 'data-golab':u.lab}, 'למעבדה של הנושא ←'));
  end.append(qc);
  const nav = el('div',{class:'unit-nav'});
  const prev = n>1 ? el('a',{class:'btn', href:'#learn-'+(n-1)}, '→ יחידה '+(n-1)) : el('span');
  const doneBtn = el('button',{class:'btn '+(S.units[n]?'':'primary'), type:'button'}, S.units[n] ? '✓ סימנת שסיימת' : 'סיימתי את היחידה');
  doneBtn.addEventListener('click', () => { S.units[n] = !S.units[n]; save(); doneBtn.className = 'btn '+(S.units[n]?'':'primary'); doneBtn.textContent = S.units[n] ? '✓ סימנת שסיימת' : 'סיימתי את היחידה'; });
  const nx = n<NU ? el('a',{class:'btn', href:'#learn-'+(n+1)}, 'יחידה '+(n+1)+' ←') : el('a',{class:'btn', href:'#build'}, 'לבעיות הבחינה ←');
  nav.append(prev, doneBtn, nx); end.append(nav);
  wrap.append(end);

  function sync(){
    $('i', prog).style.width = (k/N*100)+'%';
    $('span', prog).textContent = 'צעד '+k+' מתוך '+N;
    cards.forEach((c,i) => c.hidden = i >= k);
    nextBtn.hidden = k >= N; allBtn.hidden = k >= N;
    if (k < N) nextBtn.textContent = 'הבנתי. לצעד '+(k+1)+': '+(steps[k].dataset.t||'')+' ←';
    end.hidden = k < N;
  }
  nextBtn.addEventListener('click', () => {
    k = Math.min(N, k+1); S.prog[n] = Math.max(S.prog[n]||0, k); save(); sync();
    const c = cards[k-1]; c.classList.add('fresh'); setTimeout(()=>c.classList.remove('fresh'), 900);
    c.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'});
  });
  allBtn.addEventListener('click', () => { k = N; S.prog[n] = N; save(); sync(); });
  sync();
  v.append(wrap);
  initWidgets(wrap);
}
document.addEventListener('click', e => { const a = e.target.closest('a[data-topic]'); if (a) { P.topic = +a.dataset.topic; P.mode='all'; P.idx=0; P.list=null; } });

/* ---------- teaching widgets ---------- */
function initWidgets(root){
  $$('.try', root).forEach(initTry);
  $$('.pmfmini', root).forEach(b => { const d = parseDist(b.dataset.d); b.innerHTML = pmfSVG(d, {mean: !!b.dataset.mean, lo: b.dataset.lo!=null? +b.dataset.lo : null, hi: b.dataset.hi!=null? +b.dataset.hi : null}); });
  $$('.cdflink', root).forEach(initCdfLink);
  $$('.diegrid', root).forEach(initDieGrid);
  $$('.fillF', root).forEach(initFillF);
  $$('.parab', root).forEach(initParab);
  $$('.dens', root).forEach(initDens);
  $$('.fill', root).forEach(initFill);
  $$('.tf', root).forEach(initTF);
  $$('.vennshow', root).forEach(initVennShow);
  $$('.vennq', root).forEach(initVennQ);
  $$('.sq2q', root).forEach(initSq2Q);
}
function initTry(t){
  const btns = $$('.tops > button', t); const why = $('.twhy', t);
  const base = why ? why.innerHTML : '';
  btns.forEach(b => { b.type='button'; b.addEventListener('click', () => {
    const ok = b.hasAttribute('data-ok');
    btns.forEach(x => { x.disabled = true; if (x.hasAttribute('data-ok') && ok) x.classList.add('right'); });
    b.classList.add(ok ? 'right' : 'wrong');
    if (why){
      why.innerHTML = '<span class="verdict '+(ok?'ok':'bad')+'">'+(ok?'נכון!':'לא בדיוק.')+'</span>'+(b.dataset.fb?'<span>'+b.dataset.fb+'</span>':'')+(ok?base:'');
      if (!ok){ const r = el('button',{class:'btn sm', type:'button'}, 'לנסות שוב'); r.addEventListener('click', ()=>{ btns.forEach(x=>{x.disabled=false; x.classList.remove('right','wrong');}); why.hidden = true; }); why.append(r); }
      why.hidden = false;
    }
  }); });
}
function initCdfLink(box){
  const d = parseDist(box.dataset.d); let x = d[1] ? d[1][0] : d[0][0];
  const lo = d[0][0]-1, hi = d[d.length-1][0]+1;
  const figs = el('div',{class:'figs2'}); const a = el('div'), b = el('div'); figs.append(a,b);
  const sl = el('div',{class:'slider'}, '<label>t</label><input type="range" min="'+lo+'" max="'+hi+'" step="0.5" value="'+x+'" aria-label="x"><output></output>');
  const rd = el('div',{class:'read'});
  const vd = el('div',{class:'verd info'});
  box.append(figs, sl, rd, vd);
  const inp = $('input', sl), out = $('output', sl);
  function draw(){
    a.innerHTML = pmfSVG(d, {x}) + '<p class="figcap">p(k) = Pr(X = k)</p>';
    b.innerHTML = cdfSVG(d, x) + '<p class="figcap">F(t) = Pr(X ≤ t)</p>';
    out.textContent = r4(x);
    const at = d.find(e=>Math.abs(e[0]-x)<1e-9); const Fx = Fat(d,x);
    rd.innerHTML = '<div class="rc"><span class="k">t</span><span class="v">'+r4(x)+'</span></div><div class="rc"><span class="k">p(t) = Pr(X = t)</span><span class="v">'+(at?r4(at[1]):'0')+'</span></div><div class="rc"><span class="k">F(t)</span><span class="v">'+r4(Fx)+'</span></div>';
    vd.innerHTML = x < d[0][0] ? 't קטן מהערך הקטן ביותר, ולכן <bdi>F(t) = 0</bdi>.' : x >= d[d.length-1][0] ? 't גדול או שווה לערך הגדול ביותר, ולכן <bdi>F(t) = 1</bdi>.' : at ? 't הוא ערך של X, נקודת קפיצה. F כבר כוללת את הקפיצה בגובה <bdi>'+r4(at[1])+'</bdi> (נקודה מלאה), בגלל ה־≤.' : 't נופל בין שני ערכים. F שטוחה כאן: לא נוספה שום הסתברות מאז הערך הקודם.';
  }
  inp.addEventListener('input', () => { x = +inp.value; draw(); });
  draw();
}
function initDieGrid(box){
  let k = 3;
  const chips = el('div',{class:'row', style:'justify-content:center'});
  for (let i=1;i<=6;i++){ const b = el('button',{class:'chip', type:'button', 'aria-pressed':String(i===k)}, 'Y = '+i); b.addEventListener('click',()=>{k=i; $$('.chip',chips).forEach((c,j)=>c.setAttribute('aria-pressed',String(j+1===k))); draw();}); chips.append(b); }
  const g = el('div',{class:'dg'}); const msg = el('div',{class:'verd info', style:'justify-self:stretch'});
  box.append(chips, g, msg, el('p',{class:'small muted'}, 'שורה = הקובייה הראשונה, עמודה = השנייה. מסגרת: זוגות שבהם המקסימום ≤ k.'));
  function draw(){
    let h = '<span class="h"></span>'; for (let j=1;j<=6;j++) h += '<span class="h">'+j+'</span>';
    let cnt = 0;
    for (let i=1;i<=6;i++){ h += '<span class="h">'+i+'</span>'; for (let j=1;j<=6;j++){ const m = Math.max(i,j); const on = m===k; if (on) cnt++; h += '<span class="c'+(on?' on':(m<k?' le':''))+'">'+m+'</span>'; } }
    g.innerHTML = h;
    msg.innerHTML = 'יש <b>'+cnt+'</b> זוגות שהמקסימום שלהם '+k+', כלומר <bdi>Pr(Y = '+k+') = '+cnt+'/36</bdi>. וזה <bdi>2·'+k+' − 1 = '+(2*k-1)+'</bdi>. המסגרת (k² = '+(k*k)+' זוגות) היא <bdi>Pr(Y ≤ '+k+')</bdi>.';
  }
  draw();
}
function initFillF(box){
  const d = parseDist(box.dataset.d); const rows = []; let cum = 0;
  rows.push(['x &lt; '+r4(d[0][0]), 0]);
  d.forEach(([k,p],i) => { cum += p; const nx = d[i+1]; rows.push([nx ? r4(k)+' ≤ x &lt; '+r4(nx[0]) : 'x ≥ '+r4(k), Math.min(1,+cum.toFixed(6))]); });
  const tw = el('div',{class:'tbl-wrap'}); const t = el('table');
  t.innerHTML = '<thead><tr><th>התחום</th><th>F(x)</th></tr></thead>';
  const tb = el('tbody'); const ins = [];
  rows.forEach(([r,v]) => { const tr = el('tr'); tr.append(el('td',{},r)); const td = el('td'); const i = el('input',{class:'num', type:'text', inputmode:'decimal', 'aria-label':'F בתחום '+r.replace('&lt;','<')}); td.append(i); tr.append(td); tb.append(tr); ins.push([i,v]); });
  t.append(tb); tw.append(t);
  const msg = el('div',{class:'small'}); const row = el('div',{class:'row', style:'justify-content:center'});
  const chk = el('button',{class:'btn sm primary', type:'button'}, 'בדיקה'); const show = el('button',{class:'btn sm ghost', type:'button'}, 'להראות תשובה');
  row.append(chk, show); box.append(tw, row, msg);
  chk.addEventListener('click', () => {
    let wrong=0, empty=0;
    ins.forEach(([i,v]) => { i.classList.remove('ok','bad'); const x = parseNum(i.value); if (!i.value.trim()) empty++; else if (!(Math.abs(x-v)<1e-6)) { wrong++; i.classList.add('bad'); } else i.classList.add('ok'); });
    msg.innerHTML = empty ? '<span class="muted">חסרים עוד '+empty+' ערכים.</span>' : wrong ? '<b style="color:var(--bad)">'+wrong+' תחומים לא נכונים (באדום).</b> בכל תחום F היא סכום כל ההסתברויות של הערכים שעד תחילת התחום, כולל.' : '<b style="color:var(--ok)">מושלם!</b> שים לב שהמספר האחרון הוא 1, והראשון 0.';
  });
  show.addEventListener('click', () => { ins.forEach(([i,v]) => { i.value = r4(v); i.classList.remove('bad'); i.classList.add('ok'); }); msg.innerHTML = 'כל תחום מתחיל בנקודת קפיצה (כלולה, ≤) ונגמר לפני הקפיצה הבאה (&lt;).'; });
}
function initParab(box){
  const d = parseDist(box.dataset.d), m = mean(d), V = vari(d); let c = 0;
  const lo = -10, hi = 20;
  const fig = el('div'); const sl = el('div',{class:'slider'}, '<label>c</label><input type="range" min="'+lo+'" max="'+hi+'" step="0.25" value="0" aria-label="c"><output></output>');
  const rd = el('div',{class:'read'}); const vd = el('div',{class:'verd info'});
  box.append(fig, sl, rd, vd);
  const inp = $('input', sl), out = $('output', sl);
  function draw(){
    const W = 640, H = 250, fn = t => V + (m-t)**2;
    const ymax = Math.ceil(Math.max(fn(lo),fn(hi))/50)*50; const yt=[]; for (let v=0; v<=ymax; v+=50) yt.push(v);
    const xt=[]; for (let v=lo; v<=hi; v+=5) xt.push(v);
    const f = frame(W,H,[48,14,26,40],lo,hi,0,ymax,xt,yt,'c','𝔼(X−c)²'); let s = f.g, p='';
    for (let i=0;i<=120;i++){ const t = lo+(hi-lo)*i/120; p += (i?'L':'M')+f.sx(t).toFixed(1)+' '+f.sy(fn(t)).toFixed(1); }
    s += '<path class="curve" d="'+p+'"/>';
    s += '<line class="meanline" x1="'+f.sx(lo)+'" x2="'+f.sx(hi)+'" y1="'+f.sy(V)+'" y2="'+f.sy(V)+'"/><text class="mean" x="'+(f.sx(hi)-4)+'" y="'+(f.sy(V)-6)+'" text-anchor="end">V(X)='+r4(V)+'</text>';
    s += '<text class="mean" x="'+f.sx(m)+'" y="'+(f.sy(0)-6)+'" text-anchor="middle">μ='+r4(m)+'</text>';
    const y = fn(c); s += '<line class="guide" x1="'+f.sx(c)+'" x2="'+f.sx(c)+'" y1="'+f.sy(V)+'" y2="'+f.sy(y)+'"/><circle class="mk" cx="'+f.sx(c)+'" cy="'+f.sy(y)+'" r="5.5"/>';
    const right = f.sx(c) > W-150; s += '<text class="mk" x="'+(f.sx(c)+(right?-10:10))+'" y="'+Math.max(f.sy(y)-8,38)+'" text-anchor="'+(right?'end':'start')+'">'+r4(y)+'</text>';
    fig.innerHTML = '<svg class="fig" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="פרבולה">'+s+'</svg>';
    out.textContent = r4(c);
    rd.innerHTML = '<div class="rc"><span class="k">𝔼(X−c)²</span><span class="v">'+r4(y)+'</span></div><div class="rc"><span class="k">V(X)</span><span class="v">'+r4(V)+'</span></div><div class="rc"><span class="k">(μ − c)²</span><span class="v">'+r4((m-c)**2)+'</span></div>';
    vd.innerHTML = Math.abs(c-m) < 0.13 ? 'c שווה לתוחלת: המחובר <bdi>(μ−c)²</bdi> מתאפס, ונשארת בדיוק השונות. זו נקודת המינימום.' : 'c רחוק <bdi>'+r4(Math.abs(c-m))+'</bdi> מהתוחלת, ולכן הערך גבוה מהשונות ב־<bdi>(μ−c)² = '+r4((m-c)**2)+'</bdi>.';
  }
  inp.addEventListener('input', () => { c = +inp.value; draw(); });
  draw();
}

/* ---------- question component ---------- */
const optText = o => Array.isArray(o) ? o[0] : o;
const optWhy = o => Array.isArray(o) ? o[1] : '';
function questionEl(q, onAnswer){
  const box = el('div',{class:'q'});
  box.append(el('div',{class:'qt'}, q.q));
  const opts = el('div',{class:'opts'});
  const letters = ['א','ב','ג','ד','ה'];
  const order = q.o === TF ? [0,1] : (q._order || (q._order = shuffle(q.o.map((_,i)=>i))));
  const fb = el('div');
  order.forEach((oi, k) => {
    const b = el('button',{class:'opt', type:'button'}, '<span class="k">'+letters[k]+'</span><span>'+optText(q.o[oi])+'</span>');
    b.dataset.oi = oi;
    b.addEventListener('click', () => {
      const ok = oi === q.a;
      $$('.opt', opts).forEach(x => { x.disabled = true; if (+x.dataset.oi===q.a) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      const st = S.qs[q.id] || {n:0, r:0}; st.n++; if (ok) st.r++; st.last = ok?1:0; S.qs[q.id]=st; save();
      const mine = optWhy(q.o[oi]);
      let html = '<div class="explain"><span class="verdict '+(ok?'ok':'bad')+'">'+(ok?'נכון!':'לא בדיוק.')+'</span>';
      if (!ok && mine) html += '<span><b>מה שבחרת:</b> '+mine+'</span>';
      html += '<span>'+q.e+'</span>';
      if (Array.isArray(q.o[0])){
        html += '<details class="allwhy"><summary>הסבר לכל אחת מהאפשרויות</summary><ul>'+order.map((j,kk)=>'<li><b>'+letters[kk]+'.</b> '+optText(q.o[j])+' — '+optWhy(q.o[j])+'</li>').join('')+'</ul></details>';
      }
      fb.innerHTML = html+'</div>';
      if (onAnswer) onAnswer(ok);
    });
    opts.append(b);
  });
  box.append(opts, fb);
  return box;
}

/* ---------- practice ---------- */
const P = {mode:'all', topic:0, list:null, idx:0, exam:null};
function buildTopics(){
  const t = $('#pTopics'); t.innerHTML='';
  const mk = (n, label) => { const b = el('button',{class:'chip', type:'button', 'aria-pressed': String(P.topic===n)}, label); b.addEventListener('click',()=>{P.topic=n; P.list=null; P.idx=0; renderPractice();}); t.append(b); };
  mk(0,'כל הנושאים'); UNITS.filter(u=>QS_ALL.some(q=>q.u===u.n)).forEach(u => mk(u.n, u.n+'. '+u.t.split(':')[0]+' ('+QS_ALL.filter(q=>q.u===u.n).length+')'));
}
$$('#pModes .chip').forEach(b => b.addEventListener('click', () => { P.mode = b.dataset.mode; P.list=null; P.idx=0; P.exam=null; renderPractice(); }));
function renderPractice(){
  $$('#pModes .chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode===P.mode)));
  buildTopics();
  $('#pTopics').hidden = P.mode==='exam';
  const card = $('#pCard'); card.innerHTML='';
  if (P.mode==='exam') return renderExam(card);
  if (!P.list){
    let L = QS_ALL.filter(q => !P.topic || q.u===P.topic);
    if (P.mode==='wrong') L = L.filter(q => S.qs[q.id] && S.qs[q.id].last===0);
    if (P.mode==='new') L = L.filter(q => !S.qs[q.id]);
    P.list = P.mode==='all' ? L : shuffle(L);
  }
  if (!P.list.length){
    card.append(el('div',{class:'stack'}, P.mode==='wrong' ? '<h3>אין שאלות שטעית בהן כאן</h3><p class="muted">כל שאלה שתטעה בה תופיע כאן, עד שתענה עליה נכון.</p>' : '<h3>ענית על כל השאלות בנושא הזה</h3><p class="muted">אפשר לעבור ל״כל השאלות״ או לבוחן דמה.</p>'));
    return;
  }
  if (P.idx >= P.list.length) P.idx = 0;
  const q = P.list[P.idx]; const u = UNITS.find(x=>x.n===q.u);
  card.append(el('div',{class:'pbar'}, '<span class="eyebrow">שאלה '+(P.idx+1)+' מתוך '+P.list.length+' · יחידה '+q.u+': '+u.t+'</span>'));
  const qbox = el('div',{style:'margin-top:12px'}); qbox.append(questionEl(q)); card.append(qbox);
  const nav = el('div',{class:'row', style:'margin-top:14px;justify-content:space-between'});
  const pb = el('button',{class:'btn', type:'button'}, '→ הקודמת'); pb.disabled = P.idx===0;
  pb.addEventListener('click', ()=>{P.idx--; renderPractice();});
  const nb = el('button',{class:'btn primary', type:'button'}, 'הבאה ←');
  nb.addEventListener('click', ()=>{P.idx++; if (P.idx>=P.list.length){P.idx=0; P.list=null;} renderPractice();});
  nav.append(pb, nb); card.append(nav);
}
function renderExam(card){
  if (!P.exam){
    card.append(el('div',{class:'stack'}, '<h2>בוחן דמה</h2><p>12 שאלות מכל היחידות שכבר נבנו, בלי הסברים עד הסוף. מנסים לענות בלי לחזור לחומר. בסוף רואים ציון וכל ההסברים.</p>'));
    const b = el('button',{class:'btn primary', type:'button'}, 'להתחיל');
    b.addEventListener('click', () => {
      const units = UNITS.filter(u=>QS_ALL.some(q=>q.u===u.n)); let pick = [];
      units.forEach(u => { pick.push(...shuffle(QS_ALL.filter(q=>q.u===u.n)).slice(0,2)); });
      pick.push(...shuffle(QS_ALL.filter(q=>!pick.includes(q))).slice(0, Math.max(0,12-pick.length))); pick = pick.slice(0,12);
      P.exam = {qs: shuffle(pick), ans:{}, i:0, done:false}; renderPractice();
    });
    const rw = el('div',{class:'row', style:'margin-top:12px'}); rw.append(b); card.append(rw);
    return;
  }
  const E = P.exam;
  if (E.done){
    const right = E.qs.filter(q => E.ans[q.id]===q.a).length;
    card.append(el('div',{class:'stack'}, '<span class="eyebrow">התוצאה</span><div class="score">'+right+'/'+E.qs.length+'</div><p class="muted">'+(right>=10?'מצוין. אתה מוכן לתרגיל.':right>=7?'יפה מאוד. עבור על ההסברים של הטעויות.':'זה בדיוק בשביל זה. ההסברים למטה, והשאלות נשמרו ב״שאלות שטעיתי״.')+'</p>'));
    E.qs.forEach((q,i) => {
      const ok = E.ans[q.id]===q.a;
      const b = el('div',{class:'box', style:'margin-top:12px'});
      const mine = E.ans[q.id]!=null ? q.o[E.ans[q.id]] : null;
      b.innerHTML = '<div class="qt"><b>'+(i+1)+'.</b> '+q.q+'</div><div class="explain"><span class="verdict '+(ok?'ok':'bad')+'">'+(ok?'נכון':'טעות')+' · התשובה: '+optText(q.o[q.a])+'</span>'+(ok?'':'<span class="small">ענית: '+(mine!=null?optText(mine)+(optWhy(mine)?' — '+optWhy(mine):''):'—')+'</span>')+'<span>'+q.e+'</span></div>';
      card.append(b);
    });
    const again = el('button',{class:'btn primary', type:'button', style:'margin-top:14px'}, 'בוחן חדש');
    again.addEventListener('click', ()=>{P.exam=null; renderPractice();});
    card.append(again);
    return;
  }
  const q = E.qs[E.i];
  card.append(el('div',{class:'pbar'}, '<span class="eyebrow">שאלה '+(E.i+1)+' מתוך '+E.qs.length+'</span><div class="progress" style="flex:1;max-width:240px"><i style="width:'+(E.i/E.qs.length*100)+'%"></i></div>'));
  const box = el('div',{class:'q', style:'margin-top:12px'});
  box.append(el('div',{class:'qt'}, q.q));
  const opts = el('div',{class:'opts'}); const letters=['א','ב','ג','ד'];
  const order = q.o===TF ? [0,1] : shuffle(q.o.map((_,i)=>i));
  order.forEach((oi,k) => {
    const b = el('button',{class:'opt', type:'button'}, '<span class="k">'+letters[k]+'</span><span>'+optText(q.o[oi])+'</span>');
    b.addEventListener('click', () => {
      E.ans[q.id] = oi;
      const ok = oi===q.a; const st = S.qs[q.id] || {n:0,r:0}; st.n++; if(ok) st.r++; st.last = ok?1:0; S.qs[q.id]=st; save();
      E.i++; if (E.i>=E.qs.length) E.done = true; renderPractice();
    });
    opts.append(b);
  });
  box.append(opts); card.append(box);
}

/* ---------- booklet exercises ---------- */
let EF = 0;
function renderEx(){
  const f = $('#exFilter'); f.innerHTML='';
  [[0,'הכל'],[1,'פרק 5: משתנה מקרי'],[2,'פרק 6: תוחלת ושונות']].forEach(([g,l]) => { const b = el('button',{class:'chip', type:'button', 'aria-pressed':String(EF===g)}, l+' ('+EXS.filter(p=>!g||p.g===g).length+')'); b.addEventListener('click',()=>{EF=g; renderEx();}); f.append(b); });
  const list = $('#exList'); list.innerHTML='';
  EXS.filter(p=>!EF||p.g===EF).forEach(p => {
    const c = el('div',{class:'card proof'});
    const st = S.ex[p.id];
    let tail;
    if (p.graded) tail = '<div class="lockbox">זו שאלה מהתרגיל במודל, ולכן אין כאן פתרון מלא. אחרי שענית, מביאים את התשובה לשיחה ובודקים יחד.'+(p.done?'<div style="margin-top:6px">'+p.done+'</div>':'')+'</div>';
    else tail = '<details class="full"><summary>פתרון מלא</summary><div class="sol">'+p.sol+'</div></details>';
    c.innerHTML = '<div class="row" style="justify-content:space-between"><span class="eyebrow"><span class="exnum">'+p.src+'</span> · '+p.ml+'</span>'+(st?'<span class="badge '+(st==='y'?'ok':'todo')+'">'+({y:'פתרתי',p:'חלקית',n:'צריך עזרה'}[st])+'</span>':'')+'</div>'+
      '<div class="stmt">'+p.s+'</div>'+
      '<details><summary>רמז 1</summary><div class="sol">'+p.h[0]+'</div></details>'+
      '<details><summary>רמז 2</summary><div class="sol">'+p.h[1]+'</div></details>'+ tail +
      '<div class="row" style="margin-top:6px"><span class="small muted">איך הלך?</span><button class="btn sm" data-r="y" type="button">פתרתי לבד</button><button class="btn sm" data-r="p" type="button">חלקית</button><button class="btn sm" data-r="n" type="button">צריך עזרה</button></div>';
    $$('[data-r]', c).forEach(b => b.addEventListener('click', () => { S.ex[p.id] = b.dataset.r; save(); renderEx(); }));
    list.append(c);
  });
}

/* ---------- sheet ---------- */
function renderSheet(){ const v = $('#v-sheet'); if (!v.childElementCount) v.append($('#sheet-tpl').content.cloneNode(true)); }

/* ---------- labs: tabs ---------- */
function showLab(id){
  $$('#labTabs .chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lab===id)));
  $$('[data-labpane]').forEach(p => p.hidden = p.dataset.labpane !== id);
  if (id==='lin') drawLin(); if (id==='lln') drawLLN(); if (id==='dist') drawDist(); if (id==='venn') drawVennLab(); if (id==='tree') drawTree(); if (id==='fam') drawFam(); if (id==='joint') drawJoint(); if (id==='norm') drawNorm();
}
$$('#labTabs .chip').forEach(b => b.addEventListener('click', () => showLab(b.dataset.lab)));
