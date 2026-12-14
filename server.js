// ADOT LAN server - runs on the cashier Windows PC.
// Built only with Node.js built-in modules.
const http = require('http');
const fs = require('fs');
const path = require('path');
const DATA = path.join(__dirname, 'adot-data.json');
const PORT = Number(process.env.PORT || 8787);
const KEYS = ['adot_menu','adot_orders','adot_users'];
let state = {};
try { state = JSON.parse(fs.readFileSync(DATA,'utf8')); } catch {}
function save(){ fs.writeFileSync(DATA, JSON.stringify(state,null,2)); }
function mergeOrders(incoming){
  const map = new Map((state.adot_orders||[]).map(o=>[String(o.id),o]));
  for(const o of incoming||[]){
    const id=String(o.id), old=map.get(id);
    if(!old){ map.set(id,o); continue; }
    const incomingWins=Number(o.updatedAt||o.id)>=Number(old.updatedAt||old.id);
    const merged=incomingWins?{...old,...o}:{...o,...old};
    // Station progress is merged independently so two stations cannot erase each other's updates.
    merged.stationStates={...(old.stationStates||{}),...(o.stationStates||{})};
    merged.stationUpdatedAt={...(old.stationUpdatedAt||{}),...(o.stationUpdatedAt||{})};
    for(const role of Object.keys(merged.stationStates)){
      const oldTime=Number((old.stationUpdatedAt||{})[role]||0), newTime=Number((o.stationUpdatedAt||{})[role]||0);
      if(oldTime>newTime && old.stationStates && old.stationStates[role]!==undefined) merged.stationStates[role]=old.stationStates[role];
      else if(o.stationStates && o.stationStates[role]!==undefined) merged.stationStates[role]=o.stationStates[role];
    }
    // Payment and void records are terminal states; a stale station device must not undo them.
    if(old.status==='paid' || o.status==='paid'){
      const paidRecord=old.status==='paid'?old:o;
      merged.status='paid'; merged.payment=paidRecord.payment; merged.paidAt=paidRecord.paidAt; merged.paidBy=paidRecord.paidBy;
    }
    if(old.voided || o.voided){
      const voidRecord=o.voided?o:old;
      merged.voided=true; merged.voidReason=voidRecord.voidReason; merged.voidedAt=voidRecord.voidedAt; merged.voidedBy=voidRecord.voidedBy;
    }
    map.set(id,merged);
  }
  return [...map.values()].sort((a,b)=>Number(a.id)-Number(b.id));
}
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(req.method==='GET' && url.pathname==='/api/state'){
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}); return res.end(JSON.stringify(state));
  }
  if(req.method==='POST' && url.pathname==='/api/state'){
    let body=''; req.on('data',c=>{body+=c;if(body.length>8e6)req.destroy()});
    req.on('end',()=>{try{const x=JSON.parse(body);if(!KEYS.includes(x.key))throw Error('invalid key');if(x.key==='adot_orders')state.adot_orders=mergeOrders(x.value);else state[x.key]=x.value;save();res.writeHead(200,{'Content-Type':'application/json'});res.end('{"ok":true}')}catch(e){res.writeHead(400);res.end('Bad request')}});return;
  }
  let file=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1));
  const full=path.resolve(__dirname,file); if(!full.startsWith(path.resolve(__dirname)+path.sep)){res.writeHead(403);return res.end('Forbidden')}
  fs.readFile(full,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found')}const ext=path.extname(full);const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.css':'text/css'};res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream','Cache-Control':'no-store'});res.end(data)});
});
server.listen(PORT,'0.0.0.0',()=>console.log(`ADOT server running on port ${PORT}. Open http://<CASHIER-PC-IP>:${PORT}`));
