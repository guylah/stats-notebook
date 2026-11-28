/* ================= families lab (unit 7) ================= */
const FAM = {f:'bin', n:10, p:0.3, lam:3, a:1, b:6, k:3};
function lgamma1(n){ let s=0; for (let i=2;i<=n;i++) s+=Math.log(i); return s; }
function famPmf(){
  const F = FAM, d = [];
  if (F.f==='bin'){ for (let k=0;k<=F.n;k++) d.push([k, Math.exp(lgamma1(F.n)-lgamma1(k)-lgamma1(F.n-k)+k*Math.log(F.p)+(F.n-k)*Math.log(1-F.p))]); }
  else if (F.f==='geo'){ for (let k=1;k<=60;k++){ const q=Math.pow(1-F.p,k-1)*F.p; if (k>3 && q<5e-4) break; d.push([k,q]); } }
  else if (F.f==='poi'){ for (let k=0;k<=80;k++){ const q=Math.exp(-F.lam+k*Math.log(F.lam)-lgamma1(k)); if (k>F.lam && q<5e-4) break; d.push([k,q]); } }
  else { for (let k=F.a;k<=F.b;k++) d.push([k, 1/(F.b-F.a+1)]); }
  return d;
}
function famInfo(){
  const F = FAM; const p=F.p, n=F.n, l=F.lam, a=F.a, b=F.b;
  if (F.f==='bin') return {name:'X ~ Bin('+n+', '+r4(p)+')', E:n*p, V:n*p*(1-p), Ef:'np = '+n+'·'+r4(p), Vf:'np(1−p) = '+n+'·'+r4(p)+'·'+r4(1-p),
    pk:k=>'C('+n+','+k+')·'+r4(p)+'^'+k+'·'+r4(1-p)+'^'+(n-k), story:'מספר ההצלחות ב־'+n+' ניסיונות ב״ת, כל אחד מצליח בהסתברות '+r4(p)+'.'};
  if (F.f==='geo') return {name:'X ~ G('+r4(p)+')', E:1/p, V:(1-p)/(p*p), Ef:'1/p = 1/'+r4(p), Vf:'(1−p)/p² = '+r4(1-p)+'/'+r4(p*p),
    pk:k=>r4(1-p)+'^'+(k-1)+'·'+r4(p), story:'מספר הניסיונות עד ההצלחה הראשונה (כולל), כשכל ניסיון מצליח בהסתברות '+r4(p)+'.', tail:k=>'Pr(X > '+k+') = '+r4(1-p)+'^'+k+' = '+r4(Math.pow(1-p,k))};
  if (F.f==='poi') return {name:'X ~ Pois('+r4(l)+')', E:l, V:l, Ef:'λ = '+r4(l), Vf:'λ = '+r4(l),
    pk:k=>'e^(−'+r4(l)+')·'+r4(l)+'^'+k+'/'+k+'!', story:'מספר אירועים בפרק זמן, כשבממוצע יש '+r4(l)+' אירועים בפרק זמן כזה.'};
  return {name:'X ~ U['+a+', '+b+']', E:(a+b)/2, V:((b-a+1)**2-1)/12, Ef:'(a+b)/2 = ('+a+'+'+b+')/2', Vf:'((b−a+1)²−1)/12 = ('+(b-a+1)+'²−1)/12',
    pk:()=> '1/(b−a+1) = 1/'+(b-a+1), story:'מספר שלם אקראי בין '+a+' ל־'+b+', כל אחד באותה הסתברות.'};
}
function famControls(){
  const F = FAM, c = $('#fCtl'); let h = '';
  const sl = (id,lab,min,max,step,val) => '<div class="slider"><label for="'+id+'">'+lab+'</label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><output>'+r4(val)+'</output></div>';
  if (F.f==='bin') h = sl('fN','n',1,30,1,F.n) + sl('fP','p',0.05,0.95,0.05,F.p);
  else if (F.f==='geo') h = sl('fP','p',0.05,0.95,0.05,F.p);
  else if (F.f==='poi') h = sl('fL','λ',0.5,15,0.5,F.lam);
  else h = sl('fA','a',-5,10,1,F.a) + sl('fB','b',-4,15,1,F.b);
  c.innerHTML = h;
  $$('input[type=range]', c).forEach(inp => inp.addEventListener('input', () => {
    const v = +inp.value; inp.nextElementSibling.textContent = r4(v);
    if (inp.id==='fN') F.n=v; if (inp.id==='fP') F.p=v; if (inp.id==='fL') F.lam=v;
    if (inp.id==='fA'){ F.a=v; if (F.b<=F.a){ F.b=F.a+1; famControls(); } }
    if (inp.id==='fB'){ F.b=v; if (F.b<=F.a){ F.a=F.b-1; famControls(); } }
    drawFam();
  }));
}
function drawFam(){
  const d = famPmf(), I = famInfo(), F = FAM;
  const ks = d.map(e=>e[0]); const kmin = ks[0], kmax = ks[ks.length-1];
  const ks2 = $('#fK'); ks2.min = kmin; ks2.max = kmax; if (F.k<kmin) F.k=kmin; if (F.k>kmax) F.k=kmax; ks2.value = F.k; $('#fKo').textContent = F.k;
  $('#fPmf').outerHTML = pmfSVG(d, {x:F.k, mean:true, lo:kmin-1, hi:kmax+1}).replace('<svg class="fig"', '<svg class="fig" id="fPmf"');
  const k = F.k, at = d.find(e=>e[0]===k), pk = at?at[1]:0;
  const le = d.filter(e=>e[0]<=k).reduce((s,e)=>s+e[1],0);
  const ge = F.f==='bin'||F.f==='uni' ? d.filter(e=>e[0]>=k).reduce((s,e)=>s+e[1],0) : 1 - le + pk;
  $('#fOut').innerHTML =
    '<p class="small">'+I.story+'</p>'+
    '<div class="read">'+
    '<div class="rc"><span class="k">ההתפלגות</span><span class="v">'+I.name+'</span></div>'+
    '<div class="rc"><span class="k">𝔼(X)</span><span class="v">'+I.Ef+' = '+r4(I.E)+'</span></div>'+
    '<div class="rc"><span class="k">V(X)</span><span class="v">'+I.Vf+' = '+r4(I.V)+'</span></div>'+
    '<div class="rc"><span class="k">σ(X)</span><span class="v">'+r4(Math.sqrt(I.V))+'</span></div>'+
    '</div><div class="read">'+
    '<div class="rc"><span class="k">p('+k+') = Pr(X = '+k+')</span><span class="v">'+I.pk(k)+' = '+r4(pk)+'</span></div>'+
    '<div class="rc"><span class="k">Pr(X ≤ '+k+')</span><span class="v">'+r4(Math.min(1,le))+'</span></div>'+
    '<div class="rc"><span class="k">Pr(X ≥ '+k+') = 1 − Pr(X ≤ '+(k-1)+')</span><span class="v">'+r4(Math.min(1,Math.max(0,ge)))+'</span></div>'+
    (I.tail ? '<div class="rc"><span class="k">זנב (גיאומטרית)</span><span class="v">'+I.tail(k)+'</span></div>' : '')+
    '</div>'+
    ((F.f==='geo'||F.f==='poi') ? '<p class="small muted">התומך אינסופי. הגרף מציג רק ערכים עם הסתברות של לפחות 0.0005, ולכן ״לפחות k״ מחושב כמשלים.</p>' : '');
}
$$('#fFam .chip').forEach(b => b.addEventListener('click', () => {
  $$('#fFam .chip').forEach(x => x.setAttribute('aria-pressed', String(x===b)));
  FAM.f = b.dataset.ff; if (b.dataset.fn) FAM.n=+b.dataset.fn; if (b.dataset.fp) FAM.p=+b.dataset.fp; if (b.dataset.fl) FAM.lam=+b.dataset.fl;
  if (b.dataset.fa) { FAM.a=+b.dataset.fa; FAM.b=+b.dataset.fb2; }
  FAM.k = FAM.f==='geo' ? 3 : FAM.f==='uni' ? FAM.a : Math.round(FAM.f==='bin'?FAM.n*FAM.p:FAM.lam);
  famControls(); drawFam();
}));
$('#fK').addEventListener('input', e => { FAM.k = +e.target.value; drawFam(); });

/* ================= joint table lab (unit 8) ================= */
const JPRE = {
  coins: {xn:'X = עץ בהטלה הראשונה', yn:'Y = מספר העצים ב־3 הטלות', xs:['0','1'], ys:['0','1','2','3'], P:[['1/8','2/8','1/8','0'],['0','1/8','2/8','1/8']]},
  two:   {xn:'X', yn:'Y', xs:['0','1'], ys:['0','1'], P:[['0.1','0.3'],['0.2','0.4']]},
  ella:  {xn:'X = ימים עד הביקור', yn:'Y = ימי מחלה עד הביקור', xs:['3','4','5'], ys:['0','1','2','3'], P:[['0','0','0','1/64'],['0','0','0','9/256'],['243/1024','405/1024','135/512','27/512']]},
  sq:    {xn:'X אחיד על {−1,0,1}', yn:'Y = X²', xs:['-1','0','1'], ys:['0','1'], P:[['0','1/3'],['1/3','0'],['0','1/3']]},
  ind:   {xn:'X', yn:'Y', xs:['0','1'], ys:['0','1','2'], P:[['0.12','0.2','0.08'],['0.18','0.3','0.12']]}
};
let JL = JSON.parse(JSON.stringify(JPRE.coins)); let JROW = 1;
function renderJoint(){
  const t = $('#jTab'); const J = JL;
  let h = '<thead><tr><th class="small">'+'X \\ Y'+'</th>' + J.ys.map((y,j)=>'<th><input data-jy="'+j+'" value="'+y+'" aria-label="ערך של Y"></th>').join('') + '<th class="small muted">p_X</th></tr></thead><tbody>';
  J.xs.forEach((x,i) => { h += '<tr><th><input data-jx="'+i+'" value="'+x+'" aria-label="ערך של X"></th>' + J.ys.map((y,j)=>'<td><input data-jp="'+i+','+j+'" value="'+J.P[i][j]+'" aria-label="הסתברות"></td>').join('') + '<td class="n" data-jmx="'+i+'"></td></tr>'; });
  h += '<tr class="tot"><th class="small muted">p_Y</th>' + J.ys.map((y,j)=>'<td class="n" data-jmy="'+j+'"></td>').join('') + '<td class="n" id="jSum"></td></tr></tbody>';
  t.innerHTML = h;
  $$('input', t).forEach(inp => inp.addEventListener('input', () => {
    if (inp.dataset.jy!=null) J.ys[+inp.dataset.jy] = inp.value;
    else if (inp.dataset.jx!=null) J.xs[+inp.dataset.jx] = inp.value;
    else { const [i,j] = inp.dataset.jp.split(',').map(Number); J.P[i][j] = inp.value; }
    drawJoint();
  }));
  $('#jNames').textContent = J.xn + ' · ' + J.yn;
  drawJoint();
}
function drawJoint(){
  const J = JL, t = $('#jTab');
  const xs = J.xs.map(parseNum), ys = J.ys.map(parseNum);
  const P = J.P.map(r => r.map(parseNum)); let bad = false;
  $$('input[data-jp]', t).forEach(inp => { const v = parseNum(inp.value); const b = !(isFinite(v) && v>=0 && v<=1); inp.classList.toggle('badin', b); if (b) bad = true; });
  $$('input[data-jx],input[data-jy]', t).forEach(inp => { const b = !isFinite(parseNum(inp.value)); inp.classList.toggle('badin', b); if (b) bad = true; });
  const px = P.map(r => r.reduce((s,v)=>s+(isFinite(v)?v:0),0)), py = ys.map((_,j) => P.reduce((s,r)=>s+(isFinite(r[j])?r[j]:0),0));
  px.forEach((v,i) => { const c = $('[data-jmx="'+i+'"]', t); if (c) c.textContent = r4(v); });
  py.forEach((v,j) => { const c = $('[data-jmy="'+j+'"]', t); if (c) c.textContent = r4(v); });
  const sum = px.reduce((s,v)=>s+v,0); $('#jSum').textContent = r4(sum);
  const out = $('#jOut');
  if (bad){ out.innerHTML = '<div class="verd bad">יש תאים לא תקינים (באדום). הסתברות צריכה להיות מספר בין 0 ל־1, ואפשר לכתוב שבר כמו 1/8.</div>'; return; }
  if (Math.abs(sum-1) > 1e-6){ out.innerHTML = '<div class="verd bad">סכום הטבלה הוא <m>'+r4(sum)+'</m> ולא 1. בטבלה משותפת סכום <b>כל</b> התאים הוא 1.</div>'; return; }
  const EX = xs.reduce((s,x,i)=>s+x*px[i],0), EY = ys.reduce((s,y,j)=>s+y*py[j],0);
  const EX2 = xs.reduce((s,x,i)=>s+x*x*px[i],0), EY2 = ys.reduce((s,y,j)=>s+y*y*py[j],0);
  let EXY = 0; xs.forEach((x,i)=>ys.forEach((y,j)=>{ EXY += x*y*P[i][j]; }));
  const VX = Math.max(0,EX2-EX*EX), VY = Math.max(0,EY2-EY*EY), C = EXY-EX*EY;
  const rho = (VX>1e-12 && VY>1e-12) ? C/Math.sqrt(VX*VY) : NaN;
  let fail = null, fail0 = null; xs.forEach((x,i)=>ys.forEach((y,j)=>{ if (Math.abs(P[i][j]-px[i]*py[j])>1e-6){ if (!fail) fail=[i,j]; if (!fail0 && P[i][j]===0) fail0=[i,j]; } })); if (fail0) fail = fail0;
  const indep = fail ? '<div class="verd bad"><b>תלויים.</b> בתא <m>X = '+r4(xs[fail[0]])+', Y = '+r4(ys[fail[1]])+'</m> ההסתברות היא <m>'+r4(P[fail[0]][fail[1]])+'</m>, אבל מכפלת השוליים היא <m>'+r4(px[fail[0]])+' · '+r4(py[fail[1]])+' = '+r4(px[fail[0]]*py[fail[1]])+'</m>. '+(P[fail[0]][fail[1]]===0?'תא 0 עם שוליים חיוביים: ההוכחה הכי קצרה.':'תא אחד מספיק.')+'</div>'
    : '<div class="verd ok"><b>בלתי תלויים:</b> בכל התאים <m>p(k,l) = p_X(k)·p_Y(l)</m>. ולכן גם <m>Cov = 0</m>.</div>';
  const corr = Math.abs(C)<1e-9 ? (fail ? '<div class="verd info"><b>בלתי מתואמים אבל תלויים.</b> <m>Cov = 0</m> לא מוכיח אי־תלות.</div>' : '') : '<div class="verd info"><b>מתואמים</b> ('+(C>0?'חיובית':'שלילית')+'): <m>Cov = '+r4(C)+' ≠ 0</m>.</div>';
  if (JROW >= xs.length) JROW = 0;
  const rs = px[JROW];
  let cond = '';
  if (rs > 1e-12){
    const cd = ys.map((y,j)=>[y, P[JROW][j]/rs]); const Ec = cd.reduce((s,[y,q])=>s+y*q,0);
    cond = '<h3>התפלגות מותנית</h3><div class="row" id="jRows">'+xs.map((x,i)=>'<button class="chip" data-jr="'+i+'" aria-pressed="'+(i===JROW)+'">בהינתן X = '+r4(x)+'</button>').join('')+'</div>'+
      '<div class="tbl-wrap"><table><thead><tr><th class="n">l</th>'+cd.map(([y])=>'<th class="n">'+r4(y)+'</th>').join('')+'</tr></thead><tbody><tr><th>Pr(Y = l | X = '+r4(xs[JROW])+')</th>'+cd.map(([,q])=>'<td class="n">'+r4(q)+'</td>').join('')+'</tr></tbody></table></div>'+
      '<p class="small">כל תא בשורה חולק בסכום השורה, <m>'+r4(rs)+'</m>.</p><div class="read"><div class="rc"><span class="k">𝔼(Y | X = '+r4(xs[JROW])+')</span><span class="v">'+r4(Ec)+'</span></div></div>';
  }
  out.innerHTML = indep + corr +
    '<div class="read">'+
    '<div class="rc"><span class="k">𝔼(X)</span><span class="v">'+r4(EX)+'</span></div>'+
    '<div class="rc"><span class="k">𝔼(Y)</span><span class="v">'+r4(EY)+'</span></div>'+
    '<div class="rc"><span class="k">V(X)</span><span class="v">'+r4(VX)+'</span></div>'+
    '<div class="rc"><span class="k">V(Y)</span><span class="v">'+r4(VY)+'</span></div>'+
    '<div class="rc"><span class="k">𝔼(XY) = ΣΣ k·l·p(k,l)</span><span class="v">'+r4(EXY)+'</span></div>'+
    '<div class="rc"><span class="k">Cov = 𝔼(XY) − 𝔼(X)𝔼(Y)</span><span class="v">'+r4(EXY)+' − '+r4(EX*EY)+' = '+r4(C)+'</span></div>'+
    '<div class="rc"><span class="k">ρ = Cov/(σ(X)σ(Y))</span><span class="v">'+(isFinite(rho)?r4(rho):'לא מוגדר')+'</span></div>'+
    '<div class="rc"><span class="k">V(X+Y) = V(X)+V(Y)+2Cov</span><span class="v">'+r4(VX+VY+2*C)+'</span></div>'+
    '</div>' + cond;
  $$('#jRows .chip').forEach(b => b.addEventListener('click', () => { JROW = +b.dataset.jr; drawJoint(); }));
}
$$('[data-jpre]').forEach(b => b.addEventListener('click', () => { JL = JSON.parse(JSON.stringify(JPRE[b.dataset.jpre])); JROW = JL.xs.length-1; renderJoint(); }));
$('#jAddR').addEventListener('click', () => { JL.xs.push(String(JL.xs.length)); JL.P.push(JL.ys.map(()=> '0')); renderJoint(); });
$('#jAddC').addEventListener('click', () => { JL.ys.push(String(JL.ys.length)); JL.P.forEach(r=>r.push('0')); renderJoint(); });
$('#jDelR').addEventListener('click', () => { if (JL.xs.length>1){ JL.xs.pop(); JL.P.pop(); renderJoint(); } });
$('#jDelC').addEventListener('click', () => { if (JL.ys.length>1){ JL.ys.pop(); JL.P.forEach(r=>r.pop()); renderJoint(); } });
famControls(); drawFam(); renderJoint();

/* ================= continuous densities (units 9-10) ================= */
function parsePts(s){ return s.split(',').map(t => t.split(':').map(Number)); }
function densY(pts, t, side){ // side: 1 = right limit, -1 = left limit
  if (t < pts[0][0] || t > pts[pts.length-1][0]) return 0;
  let y = 0;
  for (let i=0;i<pts.length-1;i++){ const [x0,y0]=pts[i], [x1,y1]=pts[i+1]; if (x1===x0) continue;
    if (side>0 ? (t>=x0 && t<x1) : (t>x0 && t<=x1)) return y0+(y1-y0)*(t-x0)/(x1-x0); }
  return y;
}
function densF(pts, t){ let a = 0;
  for (let i=0;i<pts.length-1;i++){ const [x0,y0]=pts[i], [x1,y1]=pts[i+1]; if (x1<=x0 || t<=x0) continue;
    const u = Math.min(t,x1), yu = y0+(y1-y0)*(u-x0)/(x1-x0); a += (u-x0)*(y0+yu)/2; }
  return a; }
function densMoments(pts){ let E=0, E2=0; const N=4000; const lo=pts[0][0], hi=pts[pts.length-1][0], h=(hi-lo)/N;
  for (let i=0;i<N;i++){ const x=lo+(i+.5)*h, y=densY(pts,x,1); E+=x*y*h; E2+=x*x*y*h; } return [E, E2-E*E]; }
function densSVG(pts, a, b, o={}){
  const W=o.W||440, H=o.H||230, lo=pts[0][0]-(o.pad??0.6), hi=pts[pts.length-1][0]+(o.pad??0.6);
  const ymax0 = Math.max(...pts.map(p=>p[1])); const ys = niceStep(ymax0*1.15,4); const ytop = Math.ceil(ymax0*1.15/ys)*ys;
  const yt=[]; for (let v=0; v<=ytop+1e-9; v+=ys) yt.push(+v.toFixed(6));
  const st = (hi-lo)>14 ? Math.ceil((hi-lo)/10) : (hi-lo)>7 ? 1 : 1; const xt=[]; for (let v=Math.ceil(lo); v<=hi; v+=st) xt.push(v);
  const f = frame(W,H,[44,14,26,40],lo,hi,0,ytop,o.xt||xt,yt,'x','f(x)'); let s = f.g;
  if (a!=null){ const A=Math.max(a,lo), B=Math.min(b,hi); let poly = [[A,0],[A,densY(pts,A,1)]];
    pts.forEach(([x,y]) => { if (x>A && x<B) poly.push([x,y]); }); poly.push([B,densY(pts,B,-1)],[B,0]);
    s += '<polygon class="darea" points="'+poly.map(([x,y])=>f.sx(x)+','+f.sy(y)).join(' ')+'"/>'; }
  const line = [[lo,0]].concat(pts).concat([[hi,0]]);
  s += '<polyline class="curve acc" points="'+line.map(([x,y])=>f.sx(x)+','+f.sy(y)).join(' ')+'"/>';
  if (o.mean!=null){ const X=f.sx(o.mean), Y=f.sy(0); s += '<path class="fulcrum" d="M'+X+' '+(Y+20)+' l-7 12 h14 z"/>'; }
  return '<svg class="fig" viewBox="0 0 '+W+' '+(H)+'" role="img" aria-label="פונקציית צפיפות">'+s+'</svg>';
}
function initDens(box){
  const pts = parsePts(box.dataset.pts); let a = +(box.dataset.a ?? pts[0][0]), b = +(box.dataset.b ?? pts[pts.length-1][0]);
  const lo = pts[0][0]-0.5, hi = pts[pts.length-1][0]+0.5, step = (hi-lo)>20 ? 0.5 : 0.05;
  const fig = el('div');
  const sa = el('div',{class:'slider'}, '<label>a</label><input type="range" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+a+'" aria-label="a"><output></output>');
  const sb = el('div',{class:'slider'}, '<label>b</label><input type="range" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+b+'" aria-label="b"><output></output>');
  const rd = el('div',{class:'read'}); const vd = el('div',{class:'verd info'});
  box.append(fig, sa, sb, rd, vd);
  const ia = $('input',sa), ib = $('input',sb);
  function draw(){
    if (b < a) [a,b] = [b,a];
    $('output',sa).textContent = r4(a); $('output',sb).textContent = r4(b);
    fig.innerHTML = densSVG(pts, a, b);
    const cd = box.dataset.cdf ? box.dataset.cdf.split(':').map((v,i)=>i?+v:v) : null;
    const FF = t => !cd ? densF(pts,t) : cd[0]==='exp' ? (t<=0?0:1-Math.exp(-cd[1]*t)) : Phi((t-cd[1])/cd[2]);
    const Fa = FF(a), Fb = FF(b);
    rd.innerHTML = '<div class="rc"><span class="k">F(a)</span><span class="v">'+r4(Fa)+'</span></div><div class="rc"><span class="k">F(b)</span><span class="v">'+r4(Fb)+'</span></div><div class="rc"><span class="k">Pr(a ≤ X ≤ b) = F(b) − F(a)</span><span class="v">'+r4(Fb-Fa)+'</span></div>';
    vd.innerHTML = 'השטח הצבוע הוא ההסתברות. אותו מספר עם <m>&lt;</m> או <m>≤</m>, כי לנקודה בודדת אין שטח.';
  }
  ia.addEventListener('input', () => { a = +ia.value; draw(); }); ib.addEventListener('input', () => { b = +ib.value; draw(); });
  draw();
}

/* ================= normal table lab (unit 10) ================= */
function erf(x){ const s = Math.sign(x); x = Math.abs(x); const t = 1/(1+0.3275911*x);
  const y = 1 - (((((1.061405429*t - 1.453152027)*t) + 1.421413741)*t - 0.284496736)*t + 0.254829592)*t*Math.exp(-x*x); return s*y; }
function Phi(z){ return 0.5*(1+erf(z/Math.SQRT2)); }
function PhiInv(p){ let lo=-8, hi=8; for (let i=0;i<80;i++){ const m=(lo+hi)/2; if (Phi(m)<p) lo=m; else hi=m; } return (lo+hi)/2; }
function normPts(mu, sg){ const pts=[]; for (let i=0;i<=120;i++){ const x = mu-4*sg+8*sg*i/120; pts.push([x, Math.exp(-(((x-mu)/sg)**2)/2)/(sg*Math.sqrt(2*Math.PI))]); } return pts; }
const NL = {mu:22, sg:2, mode:'between', a:20, b:24, p:0.9};
function drawNorm(){
  const N = NL, mu=N.mu, sg=N.sg; const pts = normPts(mu,sg);
  let a, b, txt;
  const za = z => r4(Math.round(z*100)/100);
  if (N.mode==='pct'){ const z = PhiInv(N.p), x = mu+sg*z; a = mu-4*sg; b = x;
    txt = '<ol class="steps"><li><span>מחפשים x עם <m>F(x) = '+r4(N.p)+'</m>.</span></li><li><span>בטבלה: <m>Φ(z) = '+r4(N.p)+'</m> ⇒ <m>z ≈ '+za(z)+'</m>'+(N.p<0.5?' (שלילי: <m>Φ(−z) = 1 − Φ(z)</m>)':'')+'.</span></li><li><span>חוזרים מ־Z ל־X: <m>x = μ + zσ = '+r4(mu)+' + '+za(z)+'·'+r4(sg)+' ≈ '+r4(x)+'</m>.</span></li></ol>';
  } else {
    a = N.mode==='above' ? N.a : (N.mode==='below' ? mu-4*sg : N.a);
    b = N.mode==='below' ? N.b : (N.mode==='above' ? mu+4*sg : N.b);
    const z1 = (N.a-mu)/sg, z2 = (N.b-mu)/sg;
    const st = (x,z) => '<m>z = ('+r4(x)+' − '+r4(mu)+')/'+r4(sg)+' = '+za(z)+'</m>';
    if (N.mode==='below') txt = '<ol class="steps"><li><span>מתקננים: '+st(N.b,z2)+'.</span></li><li><span><m>Pr(X ≤ '+r4(N.b)+') = Φ('+za(z2)+') ≈ '+r4(Phi(z2))+'</m>'+(z2<0?' — מהטבלה: <m>1 − Φ('+za(-z2)+')</m>':'')+'.</span></li></ol>';
    else if (N.mode==='above') txt = '<ol class="steps"><li><span>מתקננים: '+st(N.a,z1)+'.</span></li><li><span><m>Pr(X &gt; '+r4(N.a)+') = 1 − Φ('+za(z1)+') ≈ '+r4(1-Phi(z1))+'</m>.</span></li></ol>';
    else txt = '<ol class="steps"><li><span>מתקננים את שני הקצוות: '+st(N.a,z1)+', '+st(N.b,z2)+'.</span></li><li><span><m>Pr('+r4(N.a)+' ≤ X ≤ '+r4(N.b)+') = Φ('+za(z2)+') − Φ('+za(z1)+') ≈ '+r4(Phi(z2)-Phi(z1))+'</m>.</span></li></ol>';
  }
  $('#nPlot').innerHTML = densSVG(pts, a, b, {pad:0, W:640, H:240}).replace(/^<svg[^>]*>|<\/svg>$/g,'');
  $('#nOut').innerHTML = '<p class="small"><m>X ~ N('+r4(mu)+', '+r4(sg)+'²)</m>. <m>Z = (X − μ)/σ ~ N(0, 1)</m>.</p>' + txt;
}
function normControls(){
  const N = NL, c = $('#nCtl'); const r = (id,lab,min,max,step,val) => '<div class="slider"><label for="'+id+'">'+lab+'</label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><output>'+r4(val)+'</output></div>';
  let h = r('nMu','μ',-50,200,0.5,N.mu) + r('nSg','σ',0.1,30,0.1,N.sg);
  const lo = N.mu-4*N.sg, hi = N.mu+4*N.sg, s = +(N.sg/20).toPrecision(1);
  if (N.mode==='pct') h += r('nP','אחוזון p',0.01,0.99,0.01,N.p);
  else { if (N.mode!=='below') h += r('nA','a',lo,hi,s,N.a); if (N.mode!=='above') h += r('nB','b',lo,hi,s,N.b); }
  c.innerHTML = h;
  $$('input', c).forEach(inp => inp.addEventListener('input', () => { const v = +inp.value; inp.nextElementSibling.textContent = r4(v);
    if (inp.id==='nMu'||inp.id==='nSg'){ const d = v - (inp.id==='nMu'?N.mu:0); if (inp.id==='nMu'){ N.a+=d; N.b+=d; N.mu=v; } else { N.sg=v; } drawNorm(); return; }
    if (inp.id==='nA') N.a=v; if (inp.id==='nB') N.b=v; if (inp.id==='nP') N.p=v; drawNorm(); }));
  $$('input', c).forEach(inp => { if (inp.id==='nMu'||inp.id==='nSg') inp.addEventListener('change', () => { normControls(); }); });
}
$$('#nMode .chip').forEach(b => b.addEventListener('click', () => { $$('#nMode .chip').forEach(x => x.setAttribute('aria-pressed', String(x===b))); NL.mode = b.dataset.nm; normControls(); drawNorm(); }));
$$('[data-npre]').forEach(b => b.addEventListener('click', () => { const [mu,sg,mode,a,bb,p] = b.dataset.npre.split(','); Object.assign(NL,{mu:+mu,sg:+sg,mode,a:+a,b:+bb,p:+p});
  $$('#nMode .chip').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.nm===mode))); normControls(); drawNorm(); }));
normControls(); drawNorm();
