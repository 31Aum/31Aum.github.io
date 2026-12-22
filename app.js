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
  var lbl=btn.querySelector('.copy-label')||btn,orig=lbl.textContent,cl=btn.getAttribute('data-copied-label')||'Copied',tm;
  btn.addEventListener('click',function(){
    var w=btn.getBoundingClientRect().width;
    copyText(E).then(function(){
      if(w)btn.style.minWidth=Math.ceil(w)+'px';
      btn.setAttribute('data-copied','true');lbl.textContent=cl;
      clearTimeout(tm);tm=setTimeout(function(){btn.removeAttribute('data-copied');lbl.textContent=orig;btn.style.minWidth='';},1800);
    }).catch(function(){});
  });
});
var reveals=document.querySelectorAll('.reveal');
if('IntersectionObserver'in window&&reveals.length){
  var io=new IntersectionObserver(function(es){
    es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('is-visible');io.unobserve(en.target);}});
  },{threshold:0.06});
  reveals.forEach(function(el){io.observe(el);});
}else{reveals.forEach(function(el){el.classList.add('is-visible');});}
var tabs=document.querySelectorAll('[data-proof-tab]'),ind=$('seg-indicator'),bp=$('ledger-before'),ap=$('ledger-after'),sl=$('proof-source-line');
function activeTab(){return document.querySelector('[data-proof-tab][aria-selected="true"]');}
function moveInd(tab){
  if(!ind||!tab||window.innerWidth<768)return;
  ind.style.width=tab.offsetWidth+'px';
  ind.style.transform='translateX('+(tab.offsetLeft-4)+'px)';
}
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
var isAgency=false,mTag=$('mode-tag'),p1=$('pkg1-price'),p2=$('pkg2-price'),pb=$('bundle-price'),mBtn=$('mode-toggle');
function setQuote(el,text,agency){
  if(!el)return;
  el.textContent=text;
  el.classList.toggle('is-agency',agency);
}
function setAgency(on,sync){
  isAgency=on;
  if(mTag)mTag.hidden=!on;
  setQuote(p1,on?'$650 flat wholesale | White-label handover':'Fixed scope & timeline confirmed after audit',on);
  setQuote(p2,on?'$550 flat wholesale | White-label staging cleanup':'Fixed scope & timeline confirmed after audit',on);
  setQuote(pb,on?'$1,050 flat wholesale | White-label full sprint':'Bundled below standalone rates | Timeline confirmed after audit',on);
  if(mBtn)mBtn.textContent=on?'Viewing white-label partner rates. Switch to direct view':'Paid-media agency? View white-label partner rates';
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
  var p=(pkgEl&&pkgEl.value)||'Not sure - 5-min audit first';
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
if(dBtn){
  var dLbl=dBtn.querySelector('.copy-label')||dBtn,dOrig=dLbl.textContent,dTm;
  dBtn.addEventListener('click',function(){
    var d=getDraft();
    copyText('To: '+E+'\nSubject: '+d.s+'\n\n'+d.b).then(function(){
      dBtn.setAttribute('data-copied','true');dLbl.textContent='Email draft copied';
      if(st)st.textContent='';
      clearTimeout(dTm);dTm=setTimeout(function(){dBtn.removeAttribute('data-copied');dLbl.textContent=dOrig;},2000);
    }).catch(function(){if(st)st.textContent='Copy blocked. Use Open in email app.';});
  });
}
syncMail();
})();
