// course units, in the syllabus order (week n = unit n). ready:false = still being written.
const UNITS = [
  {n:1, w:1, t:'מרחב מדגם ומאורעות', s:'ניסוי מקרי, Ω, מאורע, איחוד, חיתוך, משלים, דה־מורגן', lab:'venn', ready:true, review:true},
  {n:2, w:2, t:'הסתברות וחוקי החישוב', s:'Pr(A), מרחב הסתברות, הריבוע 2×2, הכלה והפרדה, מרחב סימטרי', lab:'venn', ready:false, review:true},
  {n:3, w:3, t:'קומבינטוריקה', s:'עקרון הכפל, n!, מדגם סדור, המקדם הבינומי, ארבעה סוגי דגימה', lab:null, ready:true},
  {n:4, w:4, t:'הסתברות מותנית', s:'Pr(A|B), כלל הכפל, הסתברות שלמה, בייס', lab:'tree', ready:true},
  {n:5, w:5, t:'אי־תלות ומשתנה מקרי', s:'מאורעות ב״ת, X: Ω → ℝ, תומך, p(k), פונקציית ההתפלגות המצטברת', lab:'dist', ready:true, weak:true},
  {n:6, w:6, t:'תוחלת ושונות', s:'𝔼(X), לינאריות, 𝔼(g(X)), V(X), σ(X), V(bX+a)', lab:'dist', ready:true, weak:true},
  {n:7, w:7, t:'התפלגויות בדידות מיוחדות', s:'ברנולי, אחידה, בינומית, גיאומטרית, פואסון', lab:'dist', ready:false},
  {n:8, w:8, t:'התפלגות משותפת', s:'טבלה משותפת, שוליות, מותנות, Cov, ρ, משתנים ב״ת', lab:'joint', ready:false},
  {n:9, w:9, t:'משתנה מקרי רציף', s:'פונקציית צפיפות, F, תוחלת ושונות, אחידה רציפה', lab:null, ready:false},
  {n:10, w:10, t:'נורמלית ומעריכית', s:'Z, טבלת Φ, אחוזונים, סכום של נורמליים, Exp(λ)', lab:'norm', ready:false}
];
// relative study time per unit (weak spots and the heavy exam units get more days)
const UNIT_WEIGHT = {1:1, 2:1, 3:1, 4:1.2, 5:1.5, 6:1.5, 7:1.2, 8:1.5, 9:1.3, 10:1.5};
