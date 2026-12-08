/* ---- Data sources ----
   By default the page reads the CSV files in /data.
   To pull live from Google Sheets instead, publish each tab to the web as CSV
   (File > Share > Publish to web) and paste the links below. */
const SOURCES = {
  hitters:  { live: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSTdzBSqoPML3bjpVFOKGOGA7V6XolONd_rnfDIj7BZ_9UszG8yqk2TIJBAUvrmWooj5FjN--iKsNek/pub?output=csv", file: "data/hitters.csv" },
  pitchers: { live: "", file: "data/pitchers.csv" }
};
const TEXT_COLS = new Set(["Player","Team","Rd","Pos","Level","School"]);
// what the search box looks at (Level is left out: nearly every row is "A")
const SEARCH_COLS = ["Player","Team","Pos","School"];
// first click sorts these lowest-first (where low is good, or it's a draft slot/age)
const LOW_FIRST = {
  hitters:  new Set(["Pick","Age","K%","SO","CS"]),
  pitchers: new Set(["Pick","Age","ERA","WHIP","BB%","H","R","ER","HR","BB","HBP"])
};

function parseCSV(text){
  const rows=[]; let row=[], cell="", q=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(q){ if(c==='"'){ if(text[i+1]==='"'){cell+='"';i++;} else q=false; } else cell+=c; }
    else if(c==='"') q=true;
    else if(c===','){ row.push(cell); cell=""; }
    else if(c==='\n'||c==='\r'){ if(c==='\r'&&text[i+1]==='\n') i++; row.push(cell); if(row.some(v=>v!=="")) rows.push(row); row=[]; cell=""; }
    else cell+=c;
  }
  row.push(cell); if(row.some(v=>v!=="")) rows.push(row);
  // skip any title/search lines above the real header row
  const h = rows.findIndex(r=>r[0]==="Player");
  return h>=0 ? rows.slice(h) : rows;
}

// IP like 10.1 = 10 1/3
function sortVal(col,v){
  if(TEXT_COLS.has(col)){
    if(col==="Rd"){ const n=parseFloat(v); return isNaN(n)?0.5:n; } // supplemental rounds sort near the front
    return v.toLowerCase();
  }
  if(v==="") return -Infinity;
  if(col==="IP"){ const [w,f="0"]=v.split("."); return +w + (+f)/3; }
  return parseFloat(v.replace("%",""));
}

// Fetch one tab: live Google Sheet first, saved CSV as backup. Returns { header, rows }.
async function fetchTable(tab){
  const src = SOURCES[tab];
  let text;
  try{
    if(!src.live) throw 0;
    const r = await fetch(src.live,{cache:"no-store"}); if(!r.ok) throw 0; text = await r.text();
    if(!/^\s*Player,/m.test(text)) throw 0;
  }catch(e){
    const r = await fetch(src.file); text = await r.text();
  }
  let rows = parseCSV(text);
  // drop blank/extra columns the published sheet can add
  const keep = rows[0].map((h,i)=>h.trim()!=="" ? i : -1).filter(i=>i>=0);
  rows = rows.map(r=>keep.map(i=>(r[i]||"").trim())).filter(r=>r[0]!=="");
  return { header: rows[0], rows: rows.slice(1) };
}

function esc(s){ return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
