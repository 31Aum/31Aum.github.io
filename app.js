(function(){'use strict';
var E='aum@aumvasava.me',R=document.documentElement,M=document.querySelector('meta[name="theme-color"]');
var $=function(id){return document.getElementById(id);};
var themeBtn=$('theme-toggle');
if(themeBtn)themeBtn.addEventListener('click',function(){
  var next=R.getAttribute('data-theme')==='light'?'dark':'light';
  R.setAttribute('data-theme',next);
  if(M)M.setAttribute('content',next==='light'?'#FAF9F7':'#0B0C0E');
  try{localStorage.setItem('theme',next);}catch(e){}
});
function legacyCopy(t){
  return new Promise(function(res,rej){
    var a=document.createElement('textarea');
    a.value=t;a.setAttribute('readonly','');
    a.style.cssText='position:fixed;opacity:0';
    document.body.appendChild(a);a.focus();a.select();
    try{var ok=document.execCommand('copy');document.body.removeChild(a);ok?res():rej(new Error('copy'));}
    catch(err){document.body.removeChild(a);rej(err);}
  });
}
function copyText(t){
  return(navigator.clipboard&&window.isSecureContext)?navigator.clipboard.writeText(t).catch(function(){return legacyCopy(t);}):legacyCopy(t);
}
document.querySelectorAll('[data-copy-email]').forEach(function(btn){
  var lbl=btn.querySelector('.copy-label')||btn,orig=lbl.textContent,tm;
  btn.addEventListener('click',function(){
    copyText(E).then(function(){
      btn.setAttribute('data-copied','true');lbl.textContent='Copied';
      clearTimeout(tm);tm=setTimeout(function(){btn.removeAttribute('data-copied');lbl.textContent=orig;},1800);
    }).catch(function(){});
  });
});
var reveals=document.querySelectorAll('.reveal');
if('IntersectionObserver'in window&&reveals.length){
  var io=new IntersectionObserver(function(es){
    es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('is-visible');io.unobserve(en.target);}});
  },{threshold:0.08});
  reveals.forEach(function(el){io.observe(el);});
}else{reveals.forEach(function(el){el.classList.add('is-visible');});}
var tabs=document.querySelectorAll('[data-proof-tab]'),ind=$('seg-indicator'),bp=$('ledger-before'),ap=$('ledger-after'),sl=$('proof-source-line');
function moveInd(tab){
  if(!ind||!tab)return;
  ind.style.width=tab.offsetWidth+'px';
  ind.style.transform='translateX('+(tab.offsetLeft-4)+'px)';
}
function activeTab(){return document.querySelector('[data-proof-tab][aria-selected="true"]');}
tabs.forEach(function(tab){
  tab.addEventListener('click',function(){
    var k=tab.getAttribute('data-proof-tab');
    tabs.forEach(function(t){t.setAttribute('aria-selected',t===tab?'true':'false');});
    moveInd(tab);
    if(bp&&ap){bp.hidden=k!=='before';ap.hidden=k!=='after';}
    if(sl)sl.textContent=k==='after'?'Shopify Plus dev sandbox pixel-sandbox-2026, Dec 22, 2026.':'Anonymized US mid-market Shopify store audit, Dec 2026.';
  });
});
moveInd(activeTab());
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){moveInd(activeTab());});
window.addEventListener('resize',function(){moveInd(activeTab());});
var isAgency=false,mTag=$('mode-tag'),p1=$('pkg1-price'),t1=$('pkg1-term'),n1=$('pkg1-note'),p2=$('pkg2-price'),t2=$('pkg2-term'),n2=$('pkg2-note'),mBtn=$('mode-toggle');
function setAgency(on,sync){
  isAgency=on;
  if(mTag)mTag.hidden=!on;if(n1)n1.hidden=!on;if(n2)n2.hidden=!on;
  if(p1)p1.textContent=on?'$650':'$950-$1,800';
  if(t1)t1.textContent=on?'flat wholesale / 4-5 days':'4-5 days';
  if(p2)p2.textContent=on?'$550':'$750-$1,200';
  if(t2)t2.textContent=on?'flat wholesale / 3-5 days':'3-5 days';
  if(mBtn)mBtn.textContent=on?'Viewing white-label rates. Switch to direct pricing':'Paid-media agency? View white-label rates';
  if(sync&&history.replaceState){
    var u=new URL(location.href);
    on?u.searchParams.set('mode','agency'):u.searchParams.delete('mode');
    history.replaceState({},'',u.pathname+u.search+u.hash);
  }
}
try{if(new URLSearchParams(location.search).get('mode')==='agency')setAgency(true,false);}catch(e){}
if(mBtn)mBtn.addEventListener('click',function(){setAgency(!isAgency,true);});
var dlg=$('audit-dialog'),cBtn=$('dialog-close'),urlEl=$('audit-url'),pkgEl=$('audit-package'),noteEl=$('audit-note'),mLink=$('mailto-submit'),dBtn=$('copy-draft'),st=$('dialog-status');
function getDraft(){
  var s=(urlEl&&urlEl.value.trim())||'[your store URL]';
  var p=(pkgEl&&pkgEl.value)||'Not sure - audit first';
  var n=(noteEl&&noteEl.value.trim())||'';
  var sub=(isAgency?'[Agency] ':'')+'Shopify Tracking Audit: '+p;
  var ls=['Hi Aum,','','Store URL: '+s,'Package: '+p];
  if(isAgency)ls.push('Type: White-label agency partner');
  if(n)ls.push('','Notes: '+n);
  return{s:sub,b:ls.join('\n')};
}
function syncMail(){
  if(!mLink)return;
  var d=getDraft(),h='mailto:'+E+'?subject='+encodeURIComponent(d.s)+'&body='+encodeURIComponent(d.b);
  if(h.length>1800)h='mailto:'+E+'?subject='+encodeURIComponent(d.s);
  mLink.setAttribute('href',h);
}
[urlEl,pkgEl,noteEl].forEach(function(el){if(el){el.addEventListener('input',syncMail);el.addEventListener('change',syncMail);}});
document.querySelectorAll('[data-open-audit]').forEach(function(btn){
  btn.addEventListener('click',function(){
    var pkg=btn.getAttribute('data-package');
    if(pkg&&pkgEl)pkgEl.value=pkg;
    if(st)st.textContent='';
    syncMail();
    if(dlg&&typeof dlg.showModal==='function')dlg.showModal();
    else if(mLink)location.href=mLink.getAttribute('href');
  });
});
if(cBtn&&dlg)cBtn.addEventListener('click',function(){dlg.close();});
if(dlg)dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close();});
if(dBtn)dBtn.addEventListener('click',function(){
  var d=getDraft();
  copyText('To: '+E+'\nSubject: '+d.s+'\n\n'+d.b).then(function(){if(st)st.textContent='Email draft copied.';})
  .catch(function(){if(st)st.textContent='Copy blocked. Use Open in Email App.';});
});
syncMail();
})();
