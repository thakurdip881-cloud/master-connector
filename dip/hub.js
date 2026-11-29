/* DIP Control Panel — 🔌 ऐप टैब: 🤖 AI का काम (स्विच वाले कार्ड में) + 🔗 मल्टी कनेक्टर (बाएँ) + 📤 वर्कर/पैनल पर भेजें (दाएँ)
   डेटा: Firestore (master-connector) — hub/{id} सिर्फ़ मालिक; पिन किए लिंक वर्कर पढ़ सकते हैं (firestore.rules) */
import { fb } from './workers.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const toD = t => t && t.toDate ? t.toDate() : null;
const hm = d => d ? d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '';

/* कोई भी चीज़ पेस्ट करें → पहचान + https लिंक */
export function detect(raw) {
  let s = String(raw || '').trim(); if (!s) return null;
  const d = s.replace(/[\s\-+()]/g, '');
  if (/^(91)?[6-9]\d{9}$/.test(d)) { const n = d.slice(-10); return { type: 'wa', icon: '💬', label: 'WhatsApp', url: 'https://wa.me/91' + n, show: n }; }
  if (/^@[A-Za-z0-9_]{4,}$/.test(s)) return { type: 'tg', icon: '✈️', label: 'Telegram', url: 'https://t.me/' + s.slice(1), show: s };
  if (!/^https?:\/\//i.test(s)) { if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s)) s = 'https://' + s; else return null; }
  s = s.replace(/^http:/i, 'https:');
  let h = ''; try { h = new URL(s).hostname.replace(/^www\./, ''); } catch (e) { return null; }
  const R = [[/(^|\.)t\.me$|telegram\./, 'tg', '✈️', 'Telegram'], [/wa\.me$|whatsapp\./, 'wa', '💬', 'WhatsApp'], [/youtu\.?be/, 'yt', '▶️', 'YouTube'],
    [/instagram\./, 'ig', '📸', 'Instagram'], [/facebook\.|fb\./, 'fbk', '📘', 'Facebook'], [/drive\.google|docs\.google/, 'gd', '📁', 'Google Drive'],
    [/play\.google/, 'ps', '📲', 'Play Store'], [/github\.io$/, 'dip', '🪔', 'DIP पेज']];
  const m = R.find(r => r[0].test(h));
  const ref = /[?&](ref|r|refer|referral|invite|code|wid)=/i.test(s);
  return m ? { type: m[1], icon: m[2], label: m[3] + (ref ? ' · रेफर' : ''), url: s, show: h } : { type: ref ? 'ref' : 'web', icon: ref ? '🎯' : '🌐', label: ref ? 'रेफर लिंक' : 'वेब (Chrome)', url: s, show: h };
}

const CSS = `.hub2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}.hub2>.card{min-width:0;overflow:hidden}@media(max-width:340px){.hub2{grid-template-columns:1fr}}
.hub2 .card{margin:0;padding:11px}.hub2 h2{font-size:15px}.hub input,.hub select{width:100%;box-sizing:border-box;background:var(--inp,#262a30);color:var(--txt);border:1px solid var(--line);border-radius:9px;padding:9px;font:inherit;font-size:14px;margin:4px 0}
.hub .b{border:0;border-radius:9px;padding:9px 6px;font-weight:bold;font-size:13px;color:#fff;background:var(--blue,#2b6fd6);width:100%;margin-top:6px}.hub .b.g{background:#1d8a55}.hub .b.t{background:#229ed9}.hub .b.o{background:#b8862b}
.hub .li{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;justify-content:flex-end;padding:7px 0;border-top:1px solid var(--line);font-size:13px}.hub .li label{flex:1 1 100%;min-width:0;display:flex;gap:6px;align-items:center}
.hub .li .n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hub .li a,.hub .li button{flex:none;background:none;border:0;font-size:16px;padding:2px;color:var(--txt);text-decoration:none}
.hub .m{color:var(--mut);font-size:12px}.hub .pin{color:#e7b84a;font-size:11px}
.aiw{margin-top:10px}.scr{background:#0b1210;border:2px solid #1f3a2e;border-radius:12px;padding:9px 10px;color:#9ff0c3;font:12.5px/1.45 ui-monospace,Menlo,monospace;box-shadow:inset 0 0 18px #0f2a1e}
.scrTop{display:flex;justify-content:space-between;color:#e7b84a;font-weight:bold;font-size:12px;margin-bottom:6px}.scrNow{color:#fff;font-size:13.5px;padding:6px 0;border-bottom:1px dashed #1f3a2e}
.scr .log{color:#7fcfa0;max-height:120px;overflow:auto;margin-top:4px}.scr .log div{padding:2px 0;border:0}.scrSt{display:flex;justify-content:space-between;color:#e7b84a;font-size:12px;margin-top:6px;border-top:1px dashed #1f3a2e;padding-top:5px}
.aiBtns{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.aiw .aiBtns .aiT{width:100%;border-radius:10px;padding:8px}.aiw .row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 0;font-size:14px}
.aiw .aiT{border:0;border-radius:20px;padding:6px 12px;font-weight:bold;font-size:13px;color:#fff;background:#6b7280}.aiw .aiT.on{background:#1d8a55}

.aiw .dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#1d8a55;margin-right:6px;animation:aiP 1.4s infinite}@keyframes aiP{50%{opacity:.25}}`;

export async function mount(aiEl, leftEl, rightEl) {
  if (!document.getElementById('hubcss')) { const s = document.createElement('style'); s.id = 'hubcss'; s.textContent = CSS; document.head.appendChild(s); }
  [aiEl, leftEl, rightEl].forEach(e => e.classList.add('hub'));
  let X; try { X = await fb(); } catch (e) { aiEl.innerHTML = '<div class="m">इंटरनेट नहीं है</div>'; return; }
  if (!X) return;
  const { AU, F, auth, db } = X;
  const { doc, getDoc, setDoc, deleteDoc, addDoc, collection, onSnapshot, query, where, orderBy, limit, serverTimestamp, getDocs } = F;
  const toast = m => { let t = document.getElementById('hubToast'); if (!t) { t = document.createElement('div'); t.id = 'hubToast'; t.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#000d;color:#fff;padding:9px 14px;border-radius:10px;z-index:99;font-size:14px'; document.body.appendChild(t); } t.textContent = m; t.style.display = 'block'; clearTimeout(t._h); t._h = setTimeout(() => t.style.display = 'none', 2200); };
  const copy = t => (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('✓ कॉपी हो गया')).catch(() => prompt('कॉपी करें:', t));

  let ME = null, L = [], U = [], SEL = new Set(), subs = [], GO = {};
  const TRK = c => c && c.go ? 'https://thakurdip881-cloud.github.io/master-connector/r.html?i=' + c.id : (c ? c.url : '');
  const login = () => {
    const h = `<div class="m">🔐 यह हिस्सा चलाने के लिए MASTER CONNECTOR वाले ईमेल/पासवर्ड से एक बार Login करें</div>
      <input id="hE" placeholder="मोबाइल नंबर या ईमेल"><input id="hP" type="password" placeholder="पासवर्ड"><button class="b" id="hGo">Login</button>`;
    aiEl.innerHTML = '<h2 style="font-size:15px">🤖 AI का काम</h2>' + h; leftEl.innerHTML = '<h2>🔗 कनेक्टर</h2><div class="m">ऊपर Login करें</div>'; rightEl.innerHTML = '<h2>📤 भेजें</h2><div class="m">ऊपर Login करें</div>';
    aiEl.querySelector('#hGo').onclick = async () => { let e = aiEl.querySelector('#hE').value.trim(); const p = aiEl.querySelector('#hP').value; if (!e || !p) return toast('दोनों भरें');
      const dg = e.replace(/\D/g, '').slice(-10); if (/^[6-9]\d{9}$/.test(dg) && !e.includes('@')) e = dg + '@worker.masterconnector.app';
      try { await AU.signInWithEmailAndPassword(auth, e, p); } catch (x) { toast('Login नहीं हुआ — ईमेल/पासवर्ड जाँचें'); } };
  };
  AU.onAuthStateChanged(auth, async u => {
    subs.forEach(f => f()); subs = [];
    if (!u) { ME = null; return login(); }
    ME = u; aiStart(); hubStart();
  });

  /* ================= 🤖 AI का काम (स्विच वाले कार्ड में) ================= */
  let CFG = { auto: false, worker: false }, LOG = [], PQ = 0;
  function drawAI() {
    const on = CFG.auto || CFG.worker, now = LOG[0];
    aiEl.innerHTML = `<div class="scr"><div class="scrTop"><span>${on ? '<span class="dot"></span>' : '⚪ '}🤖 AI स्क्रीन</span><span>${on ? 'काम चालू' : 'आज रुका'} · ${hm(new Date())}</span></div>
      <div class="scrNow">${now ? '▶ अभी: ' + esc(now.t) : (on ? '▶ नए काम का इंतज़ार…' : '⏸ ON करें तो AI काम शुरू करेगा')}</div>
      <div class="log">${LOG.slice(1, 8).map(x => `<div>${esc(hm(x.at))} ✓ ${esc(x.t)}</div>`).join('') || '<div>— आज का बाकी काम यहाँ दिखेगा —</div>'}</div>
      <div class="scrSt"><span>आज ${LOG.length} काम</span><span>❓ बाकी सवाल ${PQ}</span></div></div>
      <div class="aiBtns"><button class="aiT${CFG.auto ? ' on' : ''}" data-ai="auto">🔓 Auto ${CFG.auto ? 'ON' : 'OFF'}</button><button class="aiT${CFG.worker ? ' on' : ''}" data-ai="worker">👷 जवाब ${CFG.worker ? 'ON' : 'OFF'}</button></div>`;
    aiEl.querySelectorAll('[data-ai]').forEach(b => b.onclick = async () => { const k = b.dataset.ai, v = !CFG[k];
      try { await setDoc(doc(db, 'aiCfg/' + k), { day: v ? todayKey() : '', by: ME.uid, at: serverTimestamp() }); CFG[k] = v; drawAI(); toast(v ? '✅ आज के लिए ON (रात 12 बजे OFF)' : '⏸ OFF'); } catch (e) { toast('अनुमति नहीं'); } });
  }
  function aiStart() {
    aiEl.classList.add('aiw');
    ['auto', 'worker'].forEach(k => subs.push(onSnapshot(doc(db, 'aiCfg/' + k), s => { CFG[k] = s.exists() && s.data().day === todayKey(); drawAI(); }, () => { })));
    const t0 = new Date(); t0.setHours(0, 0, 0, 0);
    subs.push(onSnapshot(query(collection(db, 'commands'), orderBy('createdAt', 'desc'), limit(60)), s => {
      LOG = s.docs.map(d => d.data()).filter(c => /\(AI\)|AI/.test(c.byName || '') && (toD(c.createdAt) || new Date()) >= t0)
        .map(c => ({ at: toD(c.createdAt), t: '→ ' + (c.toName || 'सब') + ': ' + String(c.text || '').slice(0, 60) })); drawAI(); }, () => { }));
    subs.push(onSnapshot(query(collection(db, 'aiQ'), orderBy('at', 'desc'), limit(30)), s => {
      const q = s.docs.map(d => d.data()); PQ = q.filter(x => !x.a).length;
      q.filter(x => x.a && (toD(x.aAt) || new Date(0)) >= t0).forEach(x => LOG.push({ at: toD(x.aAt), t: '💬 ' + (x.name || 'वर्कर') + ' को जवाब: ' + String(x.q || '').slice(0, 40) }));
      LOG.sort((a, b) => (b.at || 0) - (a.at || 0)); drawAI(); }, () => { }));
    drawAI();
  }

  /* ================= 🔗 मल्टी कनेक्टर (बाएँ) ================= */
  function drawLeft() {
    leftEl.innerHTML = `<h2>🔗 कनेक्टर</h2><div class="m">कुछ भी डालें: रेफर लिंक, Telegram @ID, WhatsApp नंबर, कोई भी वेबसाइट</div>
      <input id="kIn" placeholder="लिंक / @ID / नंबर"><div class="m" id="kDet"></div><input id="kNm" placeholder="नाम (जैसे: मेरा रेफर)"><label class="m" style="display:flex;gap:6px;align-items:center">⌛ आख़िरी तारीख (वैकल्पिक)<input id="kEx" type="date" style="flex:1;width:auto"></label>
      <button class="b o" id="kAdd">➕ जोड़ें</button>
      <div class="m" style="margin-top:8px">जुड़े (${L.length}) — ☑ चुनें, फिर दाएँ से भेजें</div>
      ${L.map(c => `<div class="li"><label><input type="checkbox" data-sel="${c.id}" ${SEL.has(c.id) ? 'checked' : ''} style="width:auto;margin:0"><span>${c.icon}</span><span class="n">${esc(c.name)}${c.pin ? ' <span class="pin">📌</span>' : ''}${GO[c.id] !== undefined ? ' <span class="m">👆' + GO[c.id] + '</span>' : ''}${c.sentAt && toD(c.sentAt) && Date.now() - toD(c.sentAt) > 2 * 864e5 ? ' <span class="pin" title="2 दिन पहले भेजा">⏰ फिर याद दिलाएँ</span>' : ''}${c.ex ? (c.ex < todayKey() ? ' <span class="pin" style="color:#e03131">⌛ बंद</span>' : ' <span class="m">⌛ ' + esc(c.ex.slice(5)) + '</span>') : ''}</span></label>
        <a href="${esc(c.url)}" target="_blank" rel="noopener" title="खोलें">↗</a><button data-cp="${c.id}" title="गिनती वाला link कॉपी">📋</button><button data-pn="${c.id}" title="वर्कर पेज पर पिन">${c.pin ? '📌' : '📍'}</button><button data-dl="${c.id}" title="हटाएँ">🗑</button><button data-qr="${c.id}" title="QR">🔳</button></div>`).join('') || '<div class="m">अभी कोई कनेक्टर नहीं</div>'}`;
    const kIn = leftEl.querySelector('#kIn'), kDet = leftEl.querySelector('#kDet');
    kIn.oninput = () => { const d = detect(kIn.value); kDet.textContent = kIn.value ? (d ? d.icon + ' ' + d.label + ' पहचाना' : '⚠️ सही लिंक/ID/नंबर नहीं') : ''; };
    leftEl.querySelector('#kAdd').onclick = async () => { const d = detect(kIn.value); if (!d) return toast('सही लिंक / @ID / नंबर डालें');
      if (L.some(c => c.url === d.url)) return toast('यह पहले से जुड़ा है');
      const name = (leftEl.querySelector('#kNm').value.trim() || d.label + ' · ' + d.show).slice(0, 60);
      try { const r = await addDoc(collection(db, 'hub'), { name, url: d.url, type: d.type, icon: d.icon, pin: false, go: true, ex: leftEl.querySelector('#kEx').value || '', at: serverTimestamp() }); SEL.add(r.id); setDoc(doc(db, 'go/' + r.id), { url: d.url, c: 0 }).catch(() => { }); toast('✅ जुड़ गया'); } catch (e) { toast('सेव नहीं हुआ'); } };
    leftEl.querySelectorAll('[data-sel]').forEach(b => b.onchange = () => { b.checked ? SEL.add(b.dataset.sel) : SEL.delete(b.dataset.sel); drawRight(); });
    leftEl.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => copy(TRK(L.find(c => c.id === b.dataset.cp))));
    leftEl.querySelectorAll('[data-pn]').forEach(b => b.onclick = async () => { const c = L.find(x => x.id === b.dataset.pn);
      try { await setDoc(doc(db, 'hub/' + c.id), { pin: !c.pin }, { merge: true }); toast(c.pin ? 'पिन हटाया' : '📌 वर्कर के "मेरे ग्राहक" पेज पर दिखेगा'); } catch (e) { toast('अनुमति नहीं'); } });
    leftEl.querySelectorAll('[data-qr]').forEach(b => b.onclick = () => { const c = L.find(x => x.id === b.dataset.qr); let q = document.getElementById('hubQr'); if (!q) { q = document.createElement('div'); q.id = 'hubQr'; q.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:99'; q.onclick = () => q.remove(); document.body.appendChild(q); }
      q.innerHTML = '<div style="background:#fff;padding:14px;border-radius:14px;text-align:center;color:#222"><img style="width:240px;height:240px" src="https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&data=' + encodeURIComponent(c.url) + '"><div style="margin-top:6px;font-weight:bold">' + esc(c.name) + '</div><div style="font-size:12px">कहीं भी टैप करें — बंद</div></div>'; });
    leftEl.querySelectorAll('[data-dl]').forEach(b => b.onclick = async () => { if (!confirm('यह कनेक्टर हटाना है?')) return; SEL.delete(b.dataset.dl); try { await deleteDoc(doc(db, 'hub/' + b.dataset.dl)); deleteDoc(doc(db, 'go/' + b.dataset.dl)).catch(() => { }); } catch (e) { toast('अनुमति नहीं'); } });
  }

  /* ================= 📤 वर्कर / पैनल पर भेजें (दाएँ) ================= */
  let TO = 'all';
  function drawRight() {
    const picked = L.filter(c => SEL.has(c.id) && !(c.ex && c.ex < todayKey()));
    rightEl.innerHTML = `<h2>📤 भेजें</h2><div class="m">चुने हुए: <b>${picked.length}</b> ${picked.map(c => c.icon).join(' ')}</div>
      <select id="sTo"><option value="all">👥 सभी वर्कर</option>${U.map(u => `<option value="${esc(u.id)}" ${TO === u.id ? 'selected' : ''}>👷 ${esc(u.name)}</option>`).join('')}</select>
      <input id="sTx" placeholder="साथ में मैसेज (जैसे: यह लिंक ग्राहकों को भेजें)">
      <label class="m" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="sAo" style="width:auto;margin:0"> वर्कर के फ़ोन पर अपने-आप खुले</label>
      <button class="b" id="sGo">📤 वर्कर पैनल पर भेजें</button>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><button class="b g" id="sWa">💬 WhatsApp</button><button class="b t" id="sTg">✈️ Telegram</button></div>
      <div class="m" style="margin-top:6px">📌 पिन वाले लिंक हर वर्कर के "मेरे ग्राहक" पेज पर हमेशा दिखते हैं</div>`;
    rightEl.querySelector('#sTo').value = TO; rightEl.querySelector('#sTo').onchange = e => TO = e.target.value;
    const txt = () => { const m = rightEl.querySelector('#sTx').value.trim(); return (m ? m + '\n' : '') + picked.map(c => c.icon + ' ' + c.name + ': ' + TRK(c)).join('\n'); };
    const sent = () => picked.forEach(c => setDoc(doc(db, 'hub/' + c.id), { sentAt: serverTimestamp() }, { merge: true }).catch(() => { }));
    const need = () => { if (!picked.length) { toast('बाएँ से ☑ कनेक्टर चुनें'); return false; } return true; };
    rightEl.querySelector('#sGo').onclick = async () => { if (!need()) return; const u = U.find(x => x.id === TO), ao = rightEl.querySelector('#sAo').checked, m = rightEl.querySelector('#sTx').value.trim();
      const b = rightEl.querySelector('#sGo'); b.disabled = true;
      try { for (const c of picked) await addDoc(collection(db, 'commands'), { text: ((m ? m + ' — ' : '🔗 ') + c.name).slice(0, 1000), to: TO, toName: u ? u.name : 'सब', kind: 'link', ref: TRK(c), autoOpen: ao, by: ME.uid, byName: 'Admin', createdAt: serverTimestamp() });
        toast('📤 ' + picked.length + ' लिंक ' + (u ? u.name : 'सभी वर्कर') + ' को भेजे'); sent(); } catch (e) { toast('भेजा नहीं गया'); }
      b.disabled = false; };
    rightEl.querySelector('#sWa').onclick = () => { if (need()) sent(), window.open('https://wa.me/?text=' + encodeURIComponent(txt()), '_blank'); };
    rightEl.querySelector('#sTg').onclick = () => { if (!need()) return; sent(); const t = txt(); window.open('https://t.me/share/url?url=' + encodeURIComponent(TRK(picked[0])) + '&text=' + encodeURIComponent(t), '_blank'); };
  }
  function hubStart() {
    subs.push(onSnapshot(collection(db, 'go'), s => { GO = {}; s.docs.forEach(d => GO[d.id] = d.data().c || 0); drawLeft(); }, () => { }));
    subs.push(onSnapshot(query(collection(db, 'hub'), orderBy('at', 'desc'), limit(50)), s => { L = s.docs.map(d => ({ id: d.id, ...d.data() })); L.forEach(c => { if (!c.icon) c.icon = '🔗'; if (!c.go) { setDoc(doc(db, 'go/' + c.id), { url: c.url, c: 0 }).then(() => setDoc(doc(db, 'hub/' + c.id), { go: true }, { merge: true })).catch(() => { }); } if (c.pin && c.ex && c.ex < todayKey()) setDoc(doc(db, 'hub/' + c.id), { pin: false }, { merge: true }).catch(() => { }); }); drawLeft(); drawRight(); }, () => { leftEl.innerHTML = '<h2>🔗 कनेक्टर</h2><div class="m">⏳ नियम लागू हो रहे हैं — 2 मिनट बाद खोलें</div>'; }));
    getDocs(collection(db, 'users')).then(s => { U = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(u => u.active !== false && u.role !== 'admin' && d0(u)).sort((a, b) => String(a.name).localeCompare(b.name)); drawRight(); }).catch(() => { });
    drawLeft(); drawRight();
  }
  const d0 = u => u.id !== ME.uid;
}
