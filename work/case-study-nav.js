(() => {
 const root=document.querySelector('.accessibility');
 const toggle=root.querySelector('.accessibility-toggle');
 const panel=root.querySelector('.accessibility-panel');
 const sizeButtons=[...panel.querySelectorAll('[data-size]')];
 const color=panel.querySelector('select');
 const talk=panel.querySelector('.accessibility-talk');
 const levels=[90,100,112,125,140];
 const base=parseFloat(getComputedStyle(document.documentElement).fontSize);
 const speech=window.speechSynthesis;
 let prefs={size:100,color:'default',talk:false};
 let timer=0,last='',utterance;
 function close(restore){
   if(panel.inert)return;
   panel.inert=true;
   panel.classList.remove("is-open");
   toggle.setAttribute('aria-expanded','false');
   if(restore)toggle.focus({preventScroll:true});
 }
 toggle.addEventListener('click',()=>{
   if(!panel.inert){close(false);return}
   panel.inert=false;
   panel.classList.add("is-open");
   toggle.setAttribute('aria-expanded','true');
 });
 document.addEventListener('pointerdown',e=>{if(!root.contains(e.target))close(false)},true);
 document.addEventListener('scroll',e=>{if(!panel.contains(e.target))close(false)},{capture:true,passive:true});
 addEventListener('blur',()=>close(false));

 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.inert){e.preventDefault();close(true)}});
const accessFilters={default:'none',contrast:'contrast(1.35)',red:'url(#portfolio-color-red) contrast(1.18)',green:'url(#portfolio-color-green) contrast(1.18)',blue:'url(#portfolio-color-blue) contrast(1.18)',grayscale:'grayscale(1)'};
 function update(next){
   prefs={...prefs,...next};
   document.documentElement.style.fontSize=prefs.size===100?'':base*prefs.size/100+'px';
   panel.querySelector('output').textContent=prefs.size+'%';
   sizeButtons[0].disabled=prefs.size===levels[0];
   sizeButtons[1].disabled=prefs.size===levels[levels.length-1];
   color.value=prefs.color;
   document.querySelectorAll('main, body > footer').forEach(el => { el.style.filter = accessFilters[prefs.color] || ''; });
   talk.setAttribute('aria-pressed',String(prefs.talk));
   talk.querySelector('span').textContent=talk.disabled?'Unavailable':prefs.talk?'On':'Off';
   if(!prefs.talk){clearTimeout(timer);speech?.cancel();last=''}
 }
 function change(next){
   update(next);
   try { sessionStorage.setItem('portfolio-accessibility', JSON.stringify(prefs)); } catch {}
 }
 sizeButtons.forEach(button=>button.addEventListener('click',()=>change({size:levels[levels.indexOf(prefs.size)+Number(button.dataset.size)]??prefs.size})));
 color.addEventListener('change',()=>change({color:color.value}));
 if(!speech||!window.SpeechSynthesisUtterance){talk.disabled=true;talk.querySelector('span').textContent='Unavailable'}
 talk.addEventListener('click',()=>{
   change({talk:!prefs.talk});
   if(prefs.talk){utterance=new SpeechSynthesisUtterance('Assistive talk on');speech.speak(utterance)}
 });
 function read(e){
   if(!prefs.talk||!speech||!e.target.closest)return;
   const node=e.target.closest('a,button,label,p,h1,h2,h3,h4,h5,h6,li,figcaption,dt,dd')||e.target;
   if(node.closest('.accessibility')||node.closest('[aria-hidden=true], [inert]'))return;
   const content=(node.getAttribute('aria-label')||node.innerText||'').trim().replace(/\s+/g,' ');
   if(!content||content.length>500||content===last)return;
   last=content;
   clearTimeout(timer);
   timer=setTimeout(()=>{
     if(!prefs.talk)return;
     speech.cancel();
     utterance=new SpeechSynthesisUtterance(content);
     utterance.lang=document.documentElement.lang||'en';
     speech.speak(utterance);
   },e.type==='focusin'?0:320);
 }
 function listen(doc){doc.addEventListener('pointerover',read);doc.addEventListener('focusin',read)}
 listen(document);
 document.querySelectorAll('iframe').forEach(frame=>frame.addEventListener('load',()=>{
   try{
    const doc=frame.contentDocument;
    if(doc){
      listen(doc);
      doc.addEventListener('pointerdown',()=>close(false),true);
      doc.addEventListener('wheel',()=>close(false),{capture:true,passive:true});
    }
   }catch{}
 }));
 addEventListener('pagehide',()=>{clearTimeout(timer);speech?.cancel()});
 try { update(JSON.parse(sessionStorage.getItem('portfolio-accessibility') || '{}')); }
 catch { update({}); }
})();
(() => {
 const button=document.querySelector('.case-study-bar .theme-switch:not(.accessibility-toggle)');
 const themes=['default','white','pastel','studio'];
 const key='portfolio-case-background';
 let theme='default';
 try { theme=sessionStorage.getItem(key)||theme; } catch {}
 if(!themes.includes(theme)) theme='default';
 function apply(){
   document.body.dataset.caseBackground=theme;
   button.setAttribute('aria-label','Change background color (current: '+theme+')');
 }
 button.addEventListener('click',()=>{
   theme=themes[(themes.indexOf(theme)+1)%themes.length];
   try { sessionStorage.setItem(key,theme); } catch {}
   apply();
 });
 apply();
})();
