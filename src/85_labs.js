
/* ---------- distribution lab ---------- */
let DL = PRESETS.coins.split(',').map(t => { const i=t.lastIndexOf(':'); return {k:t.slice(0,i), p:t.slice(i+1)}; });
let dX = 1;
function setDistPreset(name){ DL = PRESETS[name].split(',').map(t => { const i=t.lastIndexOf(':'); return {k:t.slice(0,i).replace('-','−'), p:t.slice(i+1)}; }); dX = null; renderDistRows(); drawDist(); }
function renderDistRows(){
  const tb = $('#dRows'); tb.innerHTML = '';
  DL.forEach((r,i) => {
    const tr = el('tr');
    const tk = el('td'), tp = el('td'), tx = el('td');
    const ik = el('input',{type:'text', inputmode:'decimal', value:r.k, 'aria-label':'ערך בשורה '+(i+1)});
    const ip = el('input',{type:'text', inputmode:'decimal', value:r.p, 'aria-label':'הסתברות בשורה '+(i+1)});
    ik.addEventListener('input', () => { r.k = ik.value; drawDist(); });
    ip.addEventListener('input', () => { r.p = ip.value; drawDist(); });
    const del = el('button',{class:'x', type:'button', 'aria-label':'למחוק שורה '+(i+1)}, '×');
    del.addEventListener('click', () => { DL.splice(i,1); renderDistRows(); drawDist(); });
    tk.append(ik); tp.append(ip); tx.append(del); tr.append(tk,tp,tx); tb.append(tr);
  });
}
function drawDist(){
  const rows = $$('#dRows tr');
  const d = []; const probs = []; let bad = 0;
  DL.forEach((r,i) => {
    const k = parseNum(r.k), p = parseNum(r.p); const [ik,ip] = $$('input', rows[i]||document.createElement('tr'));
    const okk = isFinite(k), okp = isFinite(p) && p>=0 && p<=1;
    if (ik) ik.classList.toggle('badin', !okk && r.k.trim()!=='');
    if (ip) ip.classList.toggle('badin', !okp && r.p.trim()!=='');
    if (okk && okp) d.push([k,p]); else if (r.k.trim()||r.p.trim()) bad++;
  });
  d.sort((a,b)=>a[0]-b[0]);
  const merged = []; d.forEach(([k,p]) => { const last = merged[merged.length-1]; if (last && Math.abs(last[0]-k)<1e-9) last[1]+=p; else merged.push([k,p]); });
  const dup = merged.length < d.length;
  const sum = merged.reduce((s,e)=>s+e[1],0);
  const chk = $('#dCheck'), out = $('#dOut');
  if (!merged.length){ chk.innerHTML = '<div class="verd bad">צריך לפחות שורה אחת עם ערך והסתברות.</div>'; out.innerHTML=''; $('#dPmf').innerHTML=''; $('#dCdf').innerHTML=''; return; }
  const okSum = Math.abs(sum-1) < 1e-6;
  let msg = okSum ? '<div class="verd ok">✓ זו פונקציית הסתברות: כל ההסתברויות בין 0 ל־1, והסכום הוא 1.</div>' : '<div class="verd bad">הסכום הוא <bdi>'+r4(sum)+'</bdi> ולא 1, ולכן זו עדיין לא פונקציית הסתברות. '+(sum<1?'חסרים <bdi>'+r4(1-sum)+'</bdi>: אולי פספסת ערך?':'יש עודף של <bdi>'+r4(sum-1)+'</bdi>: אולי ספרת מסלול פעמיים?')+'</div>';
  if (bad) msg += '<p class="err">יש '+bad+' שורות עם ערך או הסתברות לא תקינים (באדום). הסתברות צריכה להיות בין 0 ל־1.</p>';
  if (dup) msg += '<p class="small muted">אותו ערך הופיע ביותר משורה אחת, ולכן ההסתברויות שלו חוברו. זו בדיוק המלכודת ״ערך מול תוצאה״.</p>';
  chk.innerHTML = msg;
  const lo = merged[0][0]-1, hi = merged[merged.length-1][0]+1, s = $('#dX');
  s.min = lo; s.max = hi; s.step = (hi-lo)>12 ? 0.5 : 0.25;
  if (dX==null || dX<lo || dX>hi) dX = merged[Math.min(1,merged.length-1)][0];
  s.value = dX; $('#dXo').textContent = r4(dX);
  $('#dPmf').outerHTML = pmfSVG(merged, {x:dX, mean:okSum}).replace('<svg class="fig"', '<svg class="fig" id="dPmf"');
  $('#dCdf').outerHTML = cdfSVG(merged, dX).replace('<svg class="fig"', '<svg class="fig" id="dCdf"');
  const at = merged.find(e=>Math.abs(e[0]-dX)<1e-9), Fx = Fat(merged,dX);
  $('#dPx').textContent = at ? r4(at[1]) : '0'; $('#dF').textContent = r4(Fx); $('#dS').textContent = r4(Math.max(0,1-Fx));
  if (!okSum){ out.innerHTML = ''; return; }
  const E = mean(merged), E2 = ex2(merged), V = Math.max(0,E2-E*E);
  let cum = 0;
  const rowsH = merged.map(([k,p]) => { cum += p; return '<tr><td class="n">'+r4(k)+'</td><td class="n">'+r4(p)+'</td><td class="n">'+r4(k*p)+'</td><td class="n">'+r4(k*k*p)+'</td><td class="n">'+r4(Math.min(1,cum))+'</td></tr>'; }).join('');
  let piece = ''; cum = 0; const W = 14;
  const pad = s => s + ' '.repeat(Math.max(1, W - s.length));
  piece += '       ⎧ ' + pad('0') + 'x < ' + r4(merged[0][0]) + '\n';
  merged.forEach(([k,p],i) => { cum += p; const nx = merged[i+1]; const br = i===merged.length-1 ? '⎩' : (i===Math.floor((merged.length-1)/2) ? '⎨' : '⎪');
    piece += (br==='⎨' ? 'F(x) = ' : '       ') + br + ' ' + pad(r4(Math.min(1,cum))) + (nx ? r4(k)+' ≤ x < '+r4(nx[0]) : 'x ≥ '+r4(k)) + '\n'; });
  out.innerHTML = '<h3>טבלת החישוב</h3><div class="tbl-wrap"><table><thead><tr><th class="n">k</th><th class="n">Pr(X=k)</th><th class="n">k·Pr</th><th class="n">k²·Pr</th><th class="n">F(k)</th></tr></thead><tbody>'+rowsH+
    '<tr class="tot"><td>סה״כ</td><td class="n">1</td><td class="n">E[X] = '+r4(E)+'</td><td class="n">E[X²] = '+r4(E2)+'</td><td></td></tr></tbody></table></div>'+
    '<div class="read"><div class="rc"><span class="k">E[X]</span><span class="v">'+r4(E)+'</span></div><div class="rc"><span class="k">Var(X) = E[X²] − (E[X])²</span><span class="v">'+r4(E2)+' − '+r4(E*E)+' = '+r4(V)+'</span></div><div class="rc"><span class="k">σ(X)</span><span class="v">'+r4(Math.sqrt(V))+'</span></div></div>'+
    '<h3>F בפיצול לתחומים</h3><div class="piece">'+piece.replace(/</g,'&lt;')+'</div>';
}
$('#dX').addEventListener('input', e => { dX = +e.target.value; drawDist(); });
$('#dAdd').addEventListener('click', () => { DL.push({k:'',p:''}); renderDistRows(); drawDist(); const ins = $$('#dRows input'); ins[ins.length-2].focus(); });
$('#dSort').addEventListener('click', () => { DL.sort((a,b)=>(parseNum(a.k)||0)-(parseNum(b.k)||0)); renderDistRows(); drawDist(); });
$$('[data-dp]').forEach(b => b.addEventListener('click', () => setDistPreset(b.dataset.dp)));

/* ---------- urn machine ---------- */
const U = {w:2, b:1, n:3, m:'polya'};
const MODE_T = {rep:'עם החזרה', norep:'בלי החזרה', polya:'מחזירים + עוד כדור באותו צבע'};
function urnPaths(){
  const out = [];
  (function rec(w,b,seq,num,den){
    if (seq.length===U.n){ out.push({seq, num, den}); return; }
    const T = w+b; if (T===0) return;
    [['W',w],['B',b]].forEach(([c,cnt]) => { if (!cnt) return;
      let nw=w, nb=b;
      if (U.m==='norep'){ if (c==='W') nw--; else nb--; }
      if (U.m==='polya'){ if (c==='W') nw++; else nb++; }
      rec(nw, nb, seq+c, num*cnt, den*T);
    });
  })(U.w, U.b, '', 1, 1);
  return out;
}
function drawUrn(){
  $('#uW').textContent = U.w; $('#uB').textContent = U.b; $('#uN').textContent = U.n;
  $$('#uMode .chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.m===U.m)));
  $('#uBalls').innerHTML = '<span class="small muted" style="direction:rtl">בכד בהתחלה:</span>' + '<i class="ball W"></i>'.repeat(U.w) + '<i class="ball B"></i>'.repeat(U.b);
  const out = $('#uOut');
  if (U.m==='norep' && U.n > U.w+U.b){ out.innerHTML = '<div class="verd bad">בלי החזרה אי אפשר להוציא '+U.n+' כדורים מכד של '+(U.w+U.b)+'.</div>'; return; }
  const P = urnPaths(); const D = P[0].den;
  const finW = s => { const x = (s.match(/W/g)||[]).length; return U.m==='polya' ? U.w + x : U.m==='norep' ? U.w - x : U.w; };
  const showFin = U.m !== 'rep';
  const agg = {}; P.forEach(p => { const x = (p.seq.match(/W/g)||[]).length; agg[x] = (agg[x]||0) + p.num; });
  const keys = Object.keys(agg).map(Number).sort((a,b)=>a-b);
  const pathsH = P.map(p => { const x = (p.seq.match(/W/g)||[]).length;
    const factors = []; let w=U.w, b=U.b; for (const c of p.seq){ const T=w+b; factors.push((c==='W'?w:b)+'/'+T); if (U.m==='norep'){ if(c==='W') w--; else b--; } if (U.m==='polya'){ if(c==='W') w++; else b++; } }
    return '<div class="path"><span class="seq"><bdi dir="ltr">'+p.seq.split('').map(c=>'<b class="'+c+'">'+(c==='W'?'○':'●')+'</b>').join(' ')+'</bdi> &nbsp;<bdi dir="ltr" class="small muted">'+factors.join(' · ')+'</bdi></span><span class="pr">= '+fstr(frac(p.num,D))+'</span><span class="xv">'+x+' לבנים</span></div>'; }).join('');
  const sumN = keys.reduce((s,k)=>s+agg[k],0);
  const E = keys.reduce((s,k)=>s+k*agg[k]/D,0);
  out.innerHTML = '<h3>'+P.length+' מסלולים · '+MODE_T[U.m]+'</h3>'+
    '<p class="small muted">○ = לבן, ● = שחור, לפי סדר ההוצאה משמאל לימין. לכל מסלול: מכפלת ההסתברויות לאורך העץ. המכנה בכל המסלולים הוא <m>'+D+'</m>, ולכן קל לחבר.</p>'+
    '<div class="paths">'+pathsH+'</div>'+
    '<h3>מחברים מסלולים לפי מספר הלבנים שהוצאו</h3>'+
    '<div class="tbl-wrap"><table><thead><tr><th>לבנים שהוצאו</th>'+keys.map(k=>'<th class="n">'+k+'</th>').join('')+'</tr></thead><tbody>'+
    (showFin ? '<tr><td>לבנים בכד בסוף</td>'+keys.map(k=>'<td class="n">'+(U.m==='polya'?U.w+k:U.w-k)+'</td>').join('')+'</tr>' : '')+
    '<tr><td>מספר מסלולים</td>'+keys.map(k=>'<td class="n">'+P.filter(p=>(p.seq.match(/W/g)||[]).length===k).length+'</td>').join('')+'</tr>'+
    '<tr><td>הסתברות</td>'+keys.map(k=>'<td class="n">'+fstr(frac(agg[k],D))+(D>1?' ≈ '+r4(agg[k]/D):'')+'</td>').join('')+'</tr>'+
    '</tbody></table></div>'+
    '<div class="verd '+(sumN===D?'ok':'bad')+'">בדיקה: '+keys.map(k=>agg[k]).join(' + ')+' = '+sumN+', ומתוך '+D+' זה 1. ✓ · תוחלת מספר הלבנים שהוצאו: <bdi>'+r4(E)+'</bdi></div>'+
    (U.m==='polya' ? '<p class="small">שים לב: בכד ״פוליה״ לכל הסדרים עם אותו מספר לבנים יש אותה הסתברות, כי המונים והמכנים רק מחליפים סדר.</p>' : '');
}
$$('[data-u]').forEach(b => b.addEventListener('click', () => {
  const [k, op] = [b.dataset.u[0], b.dataset.u[1]]; const d = op==='+' ? 1 : -1;
  if (k==='w') U.w = Math.max(0, Math.min(6, U.w+d));
  if (k==='b') U.b = Math.max(0, Math.min(6, U.b+d));
  if (k==='n') U.n = Math.max(1, Math.min(4, U.n+d));
  if (U.w+U.b===0) { if (k==='w') U.w=1; else U.b=1; }
  drawUrn();
}));
$$('#uMode .chip').forEach(c => c.addEventListener('click', () => { U.m = c.dataset.m; drawUrn(); }));

/* ---------- F trainer ---------- */
let FT = null, ftStreak = 0;
function ftNew(){
  const m = 3 + Math.floor(Math.random()*3);
  const vals = shuffle([0,1,2,3,4,5,6,7,8]).slice(0,m).sort((a,b)=>a-b);
  const cuts = shuffle([1,2,3,4,5,6,7,8,9]).slice(0,m-1).sort((a,b)=>a-b);
  const parts = [...cuts, 10].map((c,i,arr)=> c - (i? arr[i-1] : 0));
  const d = vals.map((v,i)=>[v, parts[i]/10]);
  const sumWhere = f => Math.round(d.filter(([k])=>f(k)).reduce((s,[,p])=>s+p,0)*10)/10;
  const pick = a => a[Math.floor(Math.random()*a.length)];
  const a = pick(vals), b = pick(vals.filter(v=>v>a).concat([a+1.5])), h = pick(vals)+0.5;
  const T = [
    {q:'F('+a+') = Pr(X ≤ '+a+')', f:k=>k<=a, alt:[k=>k<a, k=>k>a, k=>k===a]},
    {q:'F('+h+')', f:k=>k<=h, alt:[k=>k>=h, k=>k<=h-0.5-1, k=>k>h]},
    {q:'Pr(X < '+a+')', f:k=>k<a, alt:[k=>k<=a, k=>k>=a, k=>k===a]},
    {q:'Pr(X ≥ '+a+')', f:k=>k>=a, alt:[k=>k>a, k=>k<a, k=>k<=a]},
    {q:'Pr(X > '+a+')', f:k=>k>a, alt:[k=>k>=a, k=>k<=a, k=>k<a]},
    {q:'Pr('+a+' < X ≤ '+r4(b)+')', f:k=>k>a&&k<=b, alt:[k=>k>=a&&k<=b, k=>k>a&&k<b, k=>k<=b]},
    {q:'Pr('+a+' ≤ X ≤ '+r4(b)+')', f:k=>k>=a&&k<=b, alt:[k=>k>a&&k<=b, k=>k>=a&&k<b, k=>k<=b]}
  ];
  const t = pick(T); const ans = sumWhere(t.f);
  const opts = [ans]; t.alt.forEach(g => { const v = sumWhere(g); if (!opts.includes(v)) opts.push(v); });
  while (opts.length < 4){ const v = Math.round(Math.random()*10)/10; if (!opts.includes(v)) opts.push(v); }
  FT = {d, t, ans, opts: shuffle(opts.slice(0,4)), done:false};
  drawFT();
}
function drawFT(){
  const {d,t} = FT;
  $('#ftTab').innerHTML = '<thead><tr><th>k</th>'+d.map(([k])=>'<th class="n">'+k+'</th>').join('')+'</tr></thead><tbody><tr><td><m>Pr(X=k)</m></td>'+d.map(([,p])=>'<td class="n">'+r4(p)+'</td>').join('')+'</tr></tbody>';
  $('#ftQ').innerHTML = 'מה <m>'+t.q.replace(/</g,'&lt;')+'</m> ?';
  const box = $('#ftOpts'); box.innerHTML = ''; $('#ftFb').innerHTML = '';
  const L = ['א','ב','ג','ד'];
  FT.opts.forEach((v,i) => {
    const b = el('button',{class:'opt', type:'button'}, '<span class="k">'+L[i]+'</span><span><m>'+r4(v)+'</m></span>');
    b.addEventListener('click', () => {
      if (FT.done) return; FT.done = true;
      const ok = Math.abs(v-FT.ans)<1e-9;
      $$('.opt', box).forEach((x,j) => { x.disabled = true; if (Math.abs(FT.opts[j]-FT.ans)<1e-9) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      ftStreak = ok ? ftStreak+1 : 0; if (ftStreak > (S.ftBest||0)) { S.ftBest = ftStreak; save(); }
      $('#ftStreak').textContent = ftStreak; $('#ftBest').textContent = S.ftBest||0;
      const inc = d.filter(([k])=>t.f(k));
      $('#ftFb').innerHTML = '<div class="explain"><span class="verdict '+(ok?'ok':'bad')+'">'+(ok?'נכון!':'לא בדיוק.')+'</span><span>הערכים שנכללים: '+(inc.length? inc.map(([k])=>'<m>'+k+'</m>').join(', ') : 'אף אחד')+'. הסכום: <m>'+(inc.length? inc.map(([,p])=>r4(p)).join(' + ')+' = ' : '')+r4(FT.ans)+'</m>.</span><span class="small muted">'+(ok?'':'בדוק אם הקצה נכלל: ≤ ו־≥ כוללים אותו, &lt; ו־&gt; לא.')+'</span></div>';
    });
    box.append(b);
  });
}
$('#ftNext').addEventListener('click', ftNew);

/* ---------- linear transform lab ---------- */
const LN = {base:'coins', a:2, b:0};
function drawLin(){
  const svg = $('#lPlot'); if (!svg || svg.closest('[hidden]')) return;
  const d = parseDist(PRESETS[LN.base]), a = LN.a, b = LN.b;
  const y = d.map(([x,p])=>[a*x+b,p]).sort((u,v)=>u[0]-v[0]);
  const mX = mean(d), vX = vari(d), mY = a*mX+b, vY = a*a*vX, sY = Math.sqrt(vY);
  const all = d.concat(y).map(e=>e[0]); let lo = Math.min(...all, mY-sY)-1, hi = Math.max(...all, mY+sY)+1;
  const W = Math.round(Math.max(420, Math.min(840, svg.clientWidth||840))), H = 250; svg.setAttribute('viewBox','0 0 '+W+' '+H);
  const st = niceStep(hi-lo, W<600?6:10); const xt=[]; for (let v=Math.ceil(lo/st)*st; v<=hi+1e-9; v+=st) xt.push(+v.toFixed(6));
  const pmax = Math.max(...d.map(e=>e[1])); const ytop = Math.ceil(pmax*1.2*10)/10; const yt=[]; for (let v=0; v<=ytop+1e-9; v+= ytop>0.3?0.1:0.05) yt.push(+v.toFixed(3));
  const f = frame(W,H,[44,14,26,40],lo,hi,0,ytop,xt,yt,'','Pr');
  const unit = (f.sx(lo+1)-f.sx(lo)); const bw = Math.max(5, Math.min(24, unit*Math.max(.5,Math.min(Math.abs(a)||1,1))*.6));
  let s = f.g;
  s += '<rect class="band" x="'+f.sx(mY-sY)+'" y="26" width="'+Math.max(0,f.sx(mY+sY)-f.sx(mY-sY))+'" height="'+(H-66)+'"/>';
  d.forEach(([k,p]) => { s += '<rect class="bar ghost" x="'+(f.sx(k)-bw/2)+'" y="'+f.sy(p)+'" width="'+bw+'" height="'+(f.sy(0)-f.sy(p))+'"/>'; });
  const ya = {}; y.forEach(([k,p]) => { ya[k] = (ya[k]||0)+p; });
  Object.keys(ya).forEach(k => { const p = ya[k]; const X = f.sx(+k); s += '<rect class="bar" x="'+(X-bw/2+2)+'" y="'+f.sy(p)+'" width="'+Math.max(2,bw-4)+'" height="'+(f.sy(0)-f.sy(p))+'" opacity=".9"/>'; });
  s += '<line class="meanline" x1="'+f.sx(mY)+'" x2="'+f.sx(mY)+'" y1="26" y2="'+(H-40)+'"/><text class="mean" x="'+(f.sx(mY)+5)+'" y="38">E[Y]='+r4(mY)+'</text>';
  svg.innerHTML = s;
  $('#lAo').textContent = r4(a); $('#lBo').textContent = r4(b); $('#lA').value = a; $('#lB').value = b;
  $('#lEX').textContent = r4(mX); $('#lVX').textContent = r4(vX); $('#lEY').textContent = r4(mY); $('#lVY').textContent = r4(vY); $('#lSY').textContent = r4(sY);
  let v;
  if (a===0) v = '<bdi>a = 0</bdi>: Y קבוע ושווה ל־b. אין פיזור בכלל, ולכן <bdi>Var(Y) = 0</bdi>.';
  else if (a===1 && b!==0) v = 'רק הזזה ב־<bdi>'+r4(b)+'</bdi>: כל עמודה זזה, התוחלת זזה איתה, והשונות לא השתנתה.';
  else v = 'המרחקים נמתחו פי <bdi>|a| = '+r4(Math.abs(a))+'</bdi>, ולכן השונות גדלה פי <bdi>a² = '+r4(a*a)+'</bdi>'+(b!==0?', וה־<bdi>b = '+r4(b)+'</bdi> רק הזיז':'')+'.'+(a<0?' סימן שלילי הופך את ההתפלגות כמו מראה, אבל השונות לא מרגישה אותו.':'');
  $('#lVerd').innerHTML = v;
  $$('#lBase .chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.lb===LN.base)));
}
$('#lA').addEventListener('input', e => { LN.a = +e.target.value; drawLin(); });
$('#lB').addEventListener('input', e => { LN.b = +e.target.value; drawLin(); });
$$('#lBase .chip').forEach(c => c.addEventListener('click', () => { LN.base = c.dataset.lb; drawLin(); }));
$$('[data-la]').forEach(c => c.addEventListener('click', () => { LN.a = +c.dataset.la; LN.b = +c.dataset.lbb; drawLin(); }));

/* ---------- law of large numbers ---------- */
const LL = {base:'die', n:0, sum:0, counts:{}, run:[]};
function llReset(){ LL.n=0; LL.sum=0; LL.counts={}; LL.run=[]; drawLLN(); }
function llDraw(k){
  const d = parseDist(PRESETS[LL.base]);
  for (let i=0;i<k;i++){ let u = Math.random(), x = d[d.length-1][0]; for (const [v,p] of d){ if (u < p){ x = v; break; } u -= p; }
    LL.n++; LL.sum += x; LL.counts[x] = (LL.counts[x]||0)+1; LL.run.push(LL.sum/LL.n); }
  if (LL.run.length > 20000){ LL.run = LL.run.filter((_,i)=>i%2===0); }
  drawLLN();
}
function drawLLN(){
  const a = $('#sRun'); if (!a || a.closest('[hidden]')) return;
  const d = parseDist(PRESETS[LL.base]), E = mean(d);
  $$('#sBase .chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.sb===LL.base)));
  const lo = d[0][0], hi = d[d.length-1][0];
  const W=420, H=240; const N = Math.max(10, LL.n);
  const xs = niceStep(N, 4); const xt=[]; for (let v=0; v<=N+1e-9; v+=xs) xt.push(v);
  const ys = niceStep(hi-lo, 4); const yt=[]; for (let v=Math.ceil(lo/ys)*ys; v<=hi+1e-9; v+=ys) yt.push(+v.toFixed(6));
  const f = frame(W,H,[44,14,26,40],0,N,lo,hi,xt,yt,'n','ממוצע');
  let s = f.g + '<line class="meanline" x1="'+f.sx(0)+'" x2="'+f.sx(N)+'" y1="'+f.sy(E)+'" y2="'+f.sy(E)+'"/>';
  if (LL.run.length){ const step = Math.max(1, Math.floor(LL.run.length/400)); let p=''; const scale = LL.n/LL.run.length;
    for (let i=0;i<LL.run.length;i+=step) p += (p?'L':'M')+f.sx((i+1)*scale).toFixed(1)+' '+f.sy(Math.max(lo,Math.min(hi,LL.run[i]))).toFixed(1);
    p += 'L'+f.sx(LL.n).toFixed(1)+' '+f.sy(LL.run[LL.run.length-1]).toFixed(1);
    s += '<path class="curve acc" d="'+p+'"/>'; }
  a.innerHTML = s;
  const pmax = Math.max(...d.map(e=>e[1]), ...d.map(([k])=>(LL.counts[k]||0)/Math.max(1,LL.n)));
  const g = frame(W,H,[44,14,26,40],lo-1,hi+1,0,Math.ceil(pmax*1.2*10)/10||0.1,xticks(d),[0,Math.ceil(pmax*1.2*10)/20,Math.ceil(pmax*1.2*10)/10],'k','');
  const gap = Math.min(...d.slice(1).map((e,i)=>e[0]-d[i][0]).concat([2])); const bw = Math.min(30, (g.sx(lo+gap)-g.sx(lo))*.55);
  let h = g.g;
  d.forEach(([k,p]) => { const fr = (LL.counts[k]||0)/Math.max(1,LL.n);
    h += '<rect class="bar freq" x="'+(g.sx(k)-bw/2)+'" y="'+g.sy(fr)+'" width="'+bw+'" height="'+(g.sy(0)-g.sy(fr))+'"/>';
    h += '<rect x="'+(g.sx(k)-bw/2)+'" y="'+g.sy(p)+'" width="'+bw+'" height="'+(g.sy(0)-g.sy(p))+'" fill="none" stroke="var(--accent)" stroke-width="1.8"/>'; });
  $('#sHist').innerHTML = h;
  $('#sN').textContent = LL.n; $('#sE').textContent = r4(E);
  $('#sM').textContent = LL.n ? r4(LL.sum/LL.n) : '–'; $('#sD').textContent = LL.n ? r4(LL.sum/LL.n - E) : '–';
}
$$('[data-sn]').forEach(b => b.addEventListener('click', () => llDraw(+b.dataset.sn)));
$('#sReset').addEventListener('click', llReset);
$$('#sBase .chip').forEach(c => c.addEventListener('click', () => { LL.base = c.dataset.sb; llReset(); }));

/* ---------- init ---------- */
const roL = new ResizeObserver(() => { drawLin(); }); roL.observe($('#lPlot'));
renderDistRows(); drawDist(); drawUrn(); ftNew(); $('#ftBest').textContent = S.ftBest||0;
route();
