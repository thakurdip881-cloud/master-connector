import {initializeTestEnvironment as I} from "@firebase/rules-unit-testing";
import {serverTimestamp,doc,getDoc,setDoc,deleteDoc} from "firebase/firestore"; import fs from "fs";
const O="Y7u25ODNNLOFBiiePyM7oR7Ts6n2"; const env=await I({projectId:"demo-x",firestore:{rules:fs.readFileSync("firestore.rules","utf8"),host:"127.0.0.1",port:8080}});
const adm=f=>env.withSecurityRulesDisabled(c=>f(c.firestore()));
await adm(async d=>{await setDoc(doc(d,"users/"+O),{name:"M",role:"admin",canEdit:true,active:true}); await setDoc(doc(d,"users/w1"),{name:"W",role:"worker",active:true}); await setDoc(doc(d,"ownerLock/on"),{at:1}); await setDoc(doc(d,"ownerDev/111"),{name:"T",ok:true});});
const t=async(n,f)=>{try{const s=await f();console.log("NATIJA",n,"=> khula, exists",s&&s.exists?s.exists():"-",JSON.stringify(s&&s.data?s.data():""))}catch(e){console.log("NATIJA",n,"=> BAND",e.code)}};
const ctx=(u,a)=>env.authenticatedContext(u,a?{auth_time:a}:{}).firestore();
await t("1 manjoor phone",()=>getDoc(doc(ctx(O,111),"users/"+O)));
await t("2 na-manjoor, sirf padhna",()=>getDoc(doc(ctx(O,222),"users/"+O)));
for(const id of ["users/"+O]) for(let i=0;i<5;i++){ const d=ctx(O,300+i); setDoc(doc(d,id),{devices:{Tecno:serverTimestamp()}},{merge:true}).catch(e=>console.log("   likhna",e.code)); await t("3."+i+" na-manjoor, likhna+padhna (asli page)",()=>getDoc(doc(d,id))); }
await t("4 bina login",()=>getDoc(doc(env.unauthenticatedContext().firestore(),"users/"+O)));
await t("5 sarthi apna",()=>getDoc(doc(ctx("w1"),"users/w1")));
await t("6 sarthi, khata hata hua",()=>getDoc(doc(ctx("gone"),"users/gone")));
await adm(d=>deleteDoc(doc(d,"users/"+O)));
await t("7 malik ka record gayab, na-manjoor",async()=>{const d=ctx(O,400),r=doc(d,"users/"+O);let s=await getDoc(r);if(!s.exists()){await setDoc(r,{name:"M",role:"admin"});s=await getDoc(r);}return s;});
await env.cleanup(); process.exit(0);
