const {chromium}=require('playwright-core'),fs=require('fs');(async()=>{
for(const u of ['https://0.peerjs.com/peerjs/id']){try{const r=await fetch(u);console.log('LJ सर्वर',r.status,(await r.text()).slice(0,60))}catch(e){console.log('LJ सर्वर बंद',e.cause&&e.cause.code||e.message)}}
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--auto-select-desktop-capture-source=Entire screen','--autoplay-policy=no-user-gesture-required']});
const code='testaa'+Math.random().toString(36).slice(2,10).replace(/[^a-z0-9]/g,'a');
fs.writeFileSync('laptop/_t.html','<script src="peerjs.min.js"></script>');
const p=await b.newPage();p.on('console',m=>console.log('LJ ऐप:',m.text().slice(0,200)));await p.goto('file://'+process.cwd()+'/laptop/_t.html');
await p.evaluate(c=>{window.E=[];const mk=()=>{const q=window.P=new Peer('dip30lap-'+c,{debug:2,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}});q.on('open',()=>E.push('open'));q.on('error',e=>E.push('err '+e.type));q.on('disconnected',()=>E.push('disc'));q.on('connection',k=>{E.push('conn');k.on('data',d=>E.push('data '+d.t))});q.on('call',x=>{x.answer();x.on('stream',s=>E.push('stream '+s.getTracks().length))})};mk()},code);
await p.waitForTimeout(8000);console.log('LJ ऐप हाल',JSON.stringify(await p.evaluate(()=>E)));
const q=await b.newPage();q.on('console',m=>console.log('LJ लैपटॉप:',m.text().slice(0,200)));await q.addInitScript(()=>{const v=document.createElement('canvas');v.width=640;v.height=360;const x=v.getContext('2d');setInterval(()=>{x.fillStyle='#0a4';x.fillRect(0,0,640,360);x.fillStyle='#fff';x.fillText(Date.now(),20,50)},100);navigator.mediaDevices.getDisplayMedia=async()=>v.captureStream(10)});
await q.goto('https://thakurdip881-cloud.github.io/master-connector/laptop/#'+code);await q.fill('#n','जाँच');await q.click('#go');await q.waitForTimeout(12000);console.log('LJ लैपटॉप हाल',await q.innerText('#st'));console.log('LJ ऐप हाल',JSON.stringify(await p.evaluate(()=>E)));
// ऐप पीछे गया और लौटा: सॉकेट टूटे, उसी नाम से फिर
await p.evaluate(()=>{E.length=0;P.socket._socket.close()});await p.waitForTimeout(1500);await p.evaluate(c=>{P.destroy();window.E=[];const q=new Peer('dip30lap-'+c);q.on('open',()=>E.push('open'));q.on('error',e=>E.push('err '+e.type))},code);await p.waitForTimeout(5000);console.log('LJ तुरंत दोबारा',JSON.stringify(await p.evaluate(()=>E)));
await b.close()})().catch(e=>{console.log('LJ E',String(e).slice(0,300));process.exit(0)})
