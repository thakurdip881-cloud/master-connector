const fs=require("fs"),F=process.env.FDB; const load=()=>{try{return JSON.parse(fs.readFileSync(F,"utf8"))}catch(e){return {}}}, D=load(), save=()=>fs.writeFileSync(F,JSON.stringify(D));
const snap=p=>({id:p.split("/").pop(),exists:!!D[p],data:()=>D[p]?JSON.parse(JSON.stringify(D[p])):undefined,ref:doc(p)});
function doc(p){return {id:p.split("/").pop(),get:async()=>snap(p),set:async(v,o)=>{v=JSON.parse(JSON.stringify(v));D[p]=o&&o.merge?{...(D[p]||{}),...v}:v;save()},delete:async()=>{delete D[p];save()},update:async v=>{D[p]={...D[p],...v};save()}}}
function q(c,W,n){return {where:(k,o,v)=>q(c,[...W,[k,o,v]],n),limit:m=>q(c,W,m),orderBy:()=>q(c,W,n),get:async()=>{const L=Object.keys(D).filter(p=>p.startsWith(c+"/")&&W.every(([k,o,v])=>{const x=D[p][k];return o==="=="?x===v:o===">"?x>v:o===">="?x>=v:true})).slice(0,n||1e9).map(snap);return {docs:L,size:L.length}},doc:i=>doc(c+"/"+i)}}
const firestore=()=>({doc,collection:c=>q(c,[],0)}); firestore.FieldValue={serverTimestamp:()=>Date.now()}; firestore.Timestamp={fromMillis:x=>x,fromDate:x=>+x};
module.exports={apps:[],initializeApp(){this.apps.push(1)},credential:{applicationDefault:()=>0},firestore,auth:()=>({})};
