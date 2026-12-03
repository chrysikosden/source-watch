(() => {
 'use strict';
 const key='tubeunpack.site.v3.theme', root=document.documentElement;
 const browserBar=document.querySelector('meta[name="theme-color"]');
 const frameOrigin=location.protocol==='file:'?'*':location.origin;
 function syncEmbed(){
  // The local review uses file: URLs. Only the theme name goes to this specific iframe.
  document.querySelector('.result-proof iframe')?.contentWindow?.postMessage({type:'tubeunpack-v3-theme',theme:root.dataset.theme},frameOrigin);
 }
 let theme;
 try{theme=localStorage.getItem(key)}catch{}
 function apply(dark){
  root.dataset.theme=dark?'dark':'light';
  browserBar.content=dark?'#090e0d':'#ffffff';
  document.getElementById('theme-toggle')?.setAttribute('aria-pressed',String(dark));
  syncEmbed();
 }
 apply(theme==='dark');
 document.addEventListener('DOMContentLoaded',()=>{
  const button=document.getElementById('theme-toggle');
  if(!button)return;
  apply(root.dataset.theme==='dark');
  document.querySelector('.result-proof iframe')?.addEventListener('load',syncEmbed);
  button.hidden=false;
  button.addEventListener('click',()=>{
   apply(root.dataset.theme!=='dark');
   try{localStorage.setItem(key,root.dataset.theme)}catch{}
  });
 });
})();
