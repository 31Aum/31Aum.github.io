(function(){'use strict';
var E='aum@aumvasava.me',R=document.documentElement,M=document.querySelector('meta[name="theme-color"]');
var $=function(id){return document.getElementById(id);};

/* Theme toggle */
var tBtn=$('theme-toggle');
if(tBtn)tBtn.addEventListener('click',function(){
  var next=R.getAttribute('data-theme')==='light'?'dark':'light';
  R.setAttribute('data-theme',next);
  if(M)M.setAttribute('content',next==='light'?'#FAF9F7':'#0B0C0E');
  try{localStorage.setItem('theme',next);}catch(e){}
});

/* Clipboard helper */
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

/* Scroll reveal */
var reveals=document.querySelectorAll('.reveal');
if('IntersectionObserver'in window&&reveals.length){
  var io=new IntersectionObserver(function(es){
    es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('is-visible');io.unobserve(en.target);}});
  },{threshold:0.06});
  reveals.forEach(function(el){io.observe(el);});
}else{reveals.forEach(function(el){el.classList.add('is-visible');});}

/* Agency wholesale mode (?mode=agency) */
var isAgency=false,mTag=$('mode-tag'),p1=$('pkg1-price'),p2=$('pkg2-price'),pb=$('bundle-price'),mBtn=$('mode-toggle');
function setQuote(el,text,agency){
  if(!el)return;
  el.textContent=text;
  el.classList.toggle('is-agency',agency);
}
function setAgency(on,sync){
  isAgency=on;
  if(mTag)mTag.hidden=!on;
  setQuote(p1,on?'$650 flat wholesale | White-label handover':'Fixed quote after store review',on);
  setQuote(p2,on?'$550 flat wholesale | White-label staging cleanup':'Fixed quote after store review',on);
  setQuote(pb,on?'$1,050 flat wholesale | White-label full sprint':'Bundled below standalone rates | Scope confirmed after review',on);
  if(mBtn)mBtn.textContent=on?'Viewing white-label partner rates. Switch to direct view':'Paid-media agency? View white-label partner rates';
  if(sync&&history.replaceState){
    var u=new URL(location.href);
    on?u.searchParams.set('mode','agency'):u.searchParams.delete('mode');
    history.replaceState({},'',u.pathname+u.search+u.hash);
  }
}
try{if(new URLSearchParams(location.search).get('mode')==='agency')setAgency(true,false);}catch(e){}
if(mBtn)mBtn.addEventListener('click',function(){setAgency(!isAgency,true);});

/* Service CTAs pre-select #contact-package */
var pkgSelect=$('contact-package');
document.querySelectorAll('[data-select-package]').forEach(function(link){
  link.addEventListener('click',function(){
    var v=link.getAttribute('data-select-package');
    if(v&&pkgSelect)pkgSelect.value=v;
  });
});

/* Strict validation helpers */
var EMAIL_RE=/^[^\s@]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,24}$/i;
var LABEL_RE=/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
var TLD_RE=/^[a-z]{2,24}$/i;
var IPV4_RE=/^\d{1,3}(?:\.\d{1,3}){3}$/;

function validateStoreUrl(raw){
  var v=(raw||'').trim();
  if(!v||v.length>180||/\s/.test(v))return null;
  var hasScheme=/^https?:\/\//i.test(v);
  if(!hasScheme&&/:/.test(v))return null;
  var u;
  try{u=new URL(hasScheme?v:'https://'+v);}catch(e){return null;}
  if(u.protocol!=='http:'&&u.protocol!=='https:')return null;
  if(u.username||u.password)return null;
  var h=u.hostname.toLowerCase();
  if(!h||h.length>253||h==='localhost'||h.indexOf('[')!==-1||h.indexOf(':')!==-1||IPV4_RE.test(h))return null;
  var parts=h.split('.');
  if(parts.length<2)return null;
  for(var i=0;i<parts.length;i++){
    if(!LABEL_RE.test(parts[i]))return null;
  }
  if(!TLD_RE.test(parts[parts.length-1]))return null;
  return u.href;
}

function validateEmail(raw){
  var v=(raw||'').trim();
  return(v.length>0&&v.length<=120&&EMAIL_RE.test(v))?v:null;
}

/* Direct Web3Forms submission with validation & 15s cooldown */
var form=$('contact-form'),emailEl=$('contact-email'),urlEl=$('contact-url'),msgEl=$('contact-message');
var emailErr=$('email-error'),urlErr=$('url-error'),subBtn=$('contact-submit'),status=$('form-status');
var cooldownEnd=0,cooldownTimer;

function setFieldErr(el,errEl,msg){
  if(!el||!errEl)return;
  if(msg){el.setAttribute('aria-invalid','true');errEl.textContent=msg;}
  else{el.removeAttribute('aria-invalid');errEl.textContent='';}
}

function startCooldown(){
  cooldownEnd=Date.now()+15000;
  clearInterval(cooldownTimer);
  subBtn.disabled=true;
  subBtn.textContent='Sent (wait 15s)';
  cooldownTimer=setInterval(function(){
    var left=Math.ceil((cooldownEnd-Date.now())/1000);
    if(left<=0){
      clearInterval(cooldownTimer);
      subBtn.disabled=false;
      subBtn.textContent='Send message';
    }else{
      subBtn.textContent='Sent (wait '+left+'s)';
    }
  },1000);
}

if(emailEl)emailEl.addEventListener('input',function(){if(emailEl.hasAttribute('aria-invalid'))setFieldErr(emailEl,emailErr,'');});
if(urlEl)urlEl.addEventListener('input',function(){if(urlEl.hasAttribute('aria-invalid'))setFieldErr(urlEl,urlErr,'');});

if(form&&subBtn&&status){
  form.addEventListener('submit',function(ev){
    ev.preventDefault();
    if(Date.now()<cooldownEnd)return;
    var okEmail=validateEmail(emailEl&&emailEl.value);
    var okUrl=validateStoreUrl(urlEl&&urlEl.value);
    setFieldErr(emailEl,emailErr,okEmail?'':'Enter a valid email address.');
    setFieldErr(urlEl,urlErr,okUrl?'':'Enter a valid store domain, like yourbrand.com.');
    if(!okEmail){if(emailEl)emailEl.focus();return;}
    if(!okUrl){if(urlEl)urlEl.focus();return;}
    var origText='Send message';
    subBtn.disabled=true;
    subBtn.textContent='Sending...';
    status.className='form-status';
    status.textContent='';
    var fd=new FormData(form);
    fd.set('email',okEmail);
    fd.set('store_url',okUrl);
    if(msgEl)fd.set('message',msgEl.value.trim().slice(0,1500));
    if(isAgency)fd.set('inquiry_type','White-label agency partner');
    var payload={};
    fd.forEach(function(v,k){payload[k]=v;});
    fetch('https://api.web3forms.com/submit',{
      method:'POST',
      headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify(payload)
    }).then(function(res){
      return res.json().catch(function(){return{};}).then(function(data){return{ok:res.ok&&data.success===true};});
    }).then(function(out){
      if(out.ok){
        status.className='form-status is-success';
        status.textContent='Message sent. I will inspect your store and reply to your email.';
        form.reset();
        setFieldErr(emailEl,emailErr,'');
        setFieldErr(urlEl,urlErr,'');
        startCooldown();
      }else{
        status.className='form-status is-error';
        status.textContent='Could not send right now. Please email aum@aumvasava.me directly.';
        subBtn.disabled=false;
        subBtn.textContent=origText;
      }
    }).catch(function(){
      status.className='form-status is-error';
      status.textContent='Network error. Please email aum@aumvasava.me directly.';
      subBtn.disabled=false;
      subBtn.textContent=origText;
    });
  });
}
})();
