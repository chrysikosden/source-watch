(()=>{
 const dialog=document.querySelector('#intro'),video=document.querySelector('#film video'),screen=video.closest('.film-screen'),fullButtons=[...document.querySelectorAll('[data-full-cinema]')],central=document.createElement('button'),close=dialog.querySelector('[data-dismiss]'),edition=document.body.dataset.version;
 const replay=document.querySelector('#open-intro'),heroPlay=document.querySelector('.studio-film-link');
 heroPlay.onclick=e=>{e.preventDefault();e.stopPropagation();replay.click();};document.querySelector('[data-replay-film]').onclick=()=>replay.click();
 central.type='button';central.className='center-sound';central.setAttribute('aria-label','Unmute walkthrough');central.innerHTML='<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="m16 9 5 6m0-6-5 6"/></svg><span>Unmute</span>';
 screen.append(central);function sync(){central.hidden=!(video.muted||video.volume===0)||(!dialog.open&&video.paused);}
 central.onclick=e=>{e.stopPropagation();if(video.volume===0)video.volume=1;video.muted=false;central.hidden=true;if(dialog.open)dialog.querySelector('[data-sound]').focus({preventScroll:true});};for(const name of ['play','pause','volumechange'])video.addEventListener(name,sync);
 new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});sync();
 // Interactive controls and every pixel of the actual video stay inside. Matte, blank toolbar
 // space and native dialog backdrop dismiss. Always leave a small reachable matte on desktop.
 dialog.addEventListener('click',e=>{if(e.target.closest('button,a,select,label,summary,.film-screen'))return;const r=screen.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close.click();});
 video.controlsList?.add('nofullscreen');let owns=false,pending=false;
 function fullLabels(){for(const b of fullButtons)b.textContent=document.fullscreenElement?'Exit full screen':'Play full screen';}
 async function full(){if(pending)return;pending=true;try{if(document.fullscreenElement){await document.exitFullscreen();return;}
 // Request fullscreen while the initiating click still carries a user activation.
 if(document.documentElement.requestFullscreen){try{await document.documentElement.requestFullscreen();owns=true;}catch{/* Window-sized cinema still works where browser fullscreen is restricted. */}}
 document.dispatchEvent(new Event('tu:cinema'));}finally{pending=false;fullLabels();}}
 for(const b of fullButtons)b.onclick=full;
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&owns){owns=false;if(dialog.open)close.click();}fullLabels();});
 dialog.addEventListener('close',()=>{if(dialog.open)return;if(owns&&document.fullscreenElement){owns=false;document.exitFullscreen().catch(()=>{});}sync();});
 const choice=dialog.querySelector('.cin-edition');choice.onchange=()=>{location.href=choice.value;};fullLabels();
})();
