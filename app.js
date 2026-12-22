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

/* Direct Web3Forms submission */
var form=$('contact-form'),subBtn=$('contact-submit'),status=$('form-status');
if(form&&subBtn&&status){
  form.addEventListener('submit',function(ev){
    ev.preventDefault();
    var origText=subBtn.textContent;
    subBtn.disabled=true;
    subBtn.textContent='Sending...';
    status.className='form-status';
    status.textContent='';
    var fd=new FormData(form);
    if(isAgency)fd.set('inquiry_type','White-label agency partner');
    var payload={};
    fd.forEach(function(v,k){payload[k]=v;});
    fetch('https://api.web3forms.com/submit',{
      method:'POST',
      headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify(payload)
    }).then(function(res){
      return res.json().catch(function(){return{};}).then(function(data){return{ok:res.ok&&data.success===true,msg:data.message};});
    }).then(function(out){
      if(out.ok){
        status.className='form-status is-success';
        status.textContent='Message sent. I will inspect your store and reply to your email.';
        form.reset();
      }else{
        status.className='form-status is-error';
        status.textContent='Could not send right now. Please email aum@aumvasava.me directly.';
      }
    }).catch(function(){
      status.className='form-status is-error';
      status.textContent='Network error. Please email aum@aumvasava.me directly.';
    }).then(function(){
      subBtn.disabled=false;
      subBtn.textContent=origText;
    });
  });
}
})();
