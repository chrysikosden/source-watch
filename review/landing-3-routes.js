
(() => {
  const map=document.querySelector('.map'),network=map.querySelector('.network'),
    lines=[...network.querySelectorAll('path')],ports=[...map.querySelectorAll('.port')],
    screen=map.querySelector('.screen'),joint=network.querySelector('circle'),
    motion=matchMedia('(prefers-reduced-motion: reduce)'),narrow=matchMedia('(max-width:680px)');
  document.querySelectorAll('.tools').forEach(el=>{el.hidden=false});
  function draw(){
    const r=map.getBoundingClientRect(),s=screen.getBoundingClientRect(),
      endX=s.left+s.width/2-r.left,endY=s.top-r.top,joinY=endY-22;
    const paths=ports.map((node,i)=>{
      const p=node.getBoundingClientRect(),x=p.left+p.width/2-r.left,y=p.top+p.height/2-r.top;
      if(narrow.matches){
        const lane=i===0?5:17,bendY=joinY-8+i*8,joinX=endX-8;
        return 'M '+x+' '+y+' H '+(lane+6)+' Q '+lane+' '+y+' '+lane+' '+(y+6)+' V '+(bendY-6)+' Q '+lane+' '+bendY+' '+(lane+6)+' '+bendY+' H '+joinX+' Q '+endX+' '+bendY+' '+endX+' '+joinY;
      }
      const t=(y+joinY)/2;
      return 'M '+x+' '+y+' C '+x+' '+t+' '+endX+' '+t+' '+endX+' '+joinY;
    });
    paths.push('M '+endX+' '+joinY+' V '+endY); 
    lines.forEach((line,i)=>line.setAttribute('d',paths[i%3]));
    joint.setAttribute('cx',endX);joint.setAttribute('cy',joinY);
  }

  let visible=false,paused=false;
  const buttons=[...document.querySelectorAll('#replay,.replay-local')];
  function sync(){map.classList.toggle('run',visible&&!paused&&!document.hidden&&!motion.matches);buttons.forEach(b=>{b.textContent=paused?'Resume motion':'Pause motion'})}
  draw();new ResizeObserver(draw).observe(map);new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(map);
  buttons.forEach(b=>b.onclick=()=>{paused=!paused;sync()});motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);sync();
})();