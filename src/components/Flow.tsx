import {useEffect,useRef} from 'react'

// The folds are bundles of cubic splines. Every strand is drawn in its own
// colour, with the spacing between neighbours determining optical density.
export default function Flow(){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
   const el=ref.current
   if(!el)return
   const ctx=el.getContext('2d',{alpha:true})
   if(!ctx)return
   const still=window.matchMedia('(prefers-reduced-motion: reduce)')
   let active=true,raf=0,last=0,time=1.56,dx=0,dy=0,tx=0,ty=0
   const draw=()=>{
     const W=el.width,H=el.height
     if(!W||!H)return
     const d=Math.min(W/1000,H/823)
     ctx.setTransform(d,0,0,d,W*.52-d*520,H*.5-d*424)
     ctx.clearRect(-2000,-2000,5000,5000)
     const a=26*Math.sin(time*.67)+dy*24
     const b=29*Math.cos(time*.51)+dx*20
     const c=19*Math.sin(time*.77+2.1)
     const m=(x:number,y:number,u:number)=>x+(y-x)*u
     const pigment=(x0:number,y0:number,x1:number,y1:number,stops:[number,string][])=>{
       const g=ctx.createLinearGradient(x0,y0,x1,y1)
       for(const [p,C] of stops)g.addColorStop(p,C)
       return g
     }
     const ocean=pigment(50,730,932,203,[[0,'#eaf5ff00'],[.2,'#b8dfff6b'],[.36,'#598dff'],[.57,'#003bdc'],[.78,'#182bb3'],[1,'#90cfff']])
     const deep=pigment(310,230,890,700,[[0,'#4481ff'],[.24,'#163ff6'],[.44,'#001476'],[.62,'#1836eb'],[.85,'#6fa6ff'],[1,'#c7e6ff00']])
     const sky=pigment(410,720,650,80,[[0,'#eafdff00'],[.25,'#70d7ff'],[.47,'#3787ff'],[.76,'#335fff'],[1,'#b8cfff']])
     const stroke=(u:number,layer:CanvasGradient|string)=>{
       const r=Math.sin(u*Math.PI),k=Math.cos(u*Math.PI),z=u+.084*Math.sin(6.283*u)
       const t=m(.06,.96,z)
       ctx.beginPath()
       ctx.moveTo(-130,766+180*u+30*r)
       ctx.bezierCurveTo(80+40*u,655+116*u,318-135*u+b,820-444*u+c,495-36*u+a,511-133*u+44*r)
       ctx.bezierCurveTo(582+170*u+b,367-192*u,504+361*u,117+217*u+a,690+63*u+b,125+248*u+a)
       ctx.bezierCurveTo(890-165*u+b,133+278*u+a,1043-744*t,666+201*u-b,708-308*t,609-19*u+c)
       ctx.bezierCurveTo(482-286*u,570+12*u+c,332+103*u+a,164+233*u+b,593+158*u,241+187*u-95*r+b)
       ctx.bezierCurveTo(804+62*u,304+180*u-95*r+b,873+38*k,638-329*u+a,1310,412-346*u)
       ctx.strokeStyle=layer
       ctx.stroke()
     }
     ctx.globalCompositeOperation='source-over'
     ctx.lineWidth=4.3
     for(let j=0;j<=108;j++){
       const u=j/108
       ctx.globalAlpha=.24+.16*Math.cos(u*7)
       stroke(u,ocean)
     }
     ctx.lineWidth=1.02
     for(let j=0;j<188;j++){
       const u=j/187
       ctx.globalAlpha=.55+.27*Math.cos(u*9)
       stroke(u,u>.57?sky:deep)
     }
     ctx.lineWidth=.76
     for(let j=0;j<=98;j++){
       const u=j/98
       ctx.globalAlpha=.29+.17*Math.cos(u*8)
       stroke(u,'#ffffff')
     }
     ctx.globalAlpha=1
   }
   const queue=()=>{if(!raf&&active&&!still.matches&&!document.hidden)raf=requestAnimationFrame(tick)}
   function tick(now:number){
     raf=0
     if(now-last>38){
       time+=Math.min(70,now-last)*.001
       dx+=(tx-dx)*.072;dy+=(ty-dy)*.072
       last=now;draw()
     }
     queue()
   }
   const resize=()=>{
      const ratio=Math.min(2,Math.max(devicePixelRatio||1,1.28),1920/Math.max(el.clientWidth,el.clientHeight,1))
      el.width=el.clientWidth*ratio;el.height=el.clientHeight*ratio
      draw();queue()
   }
   const move=(e:PointerEvent)=>{tx=e.clientX/Math.max(innerWidth,1)-.5;ty=e.clientY/Math.max(innerHeight,1)-.5}
   const handle=()=>{if(!still.matches)queue();else draw()}
   const ro=new ResizeObserver(resize);ro.observe(el)
   const io=new IntersectionObserver(([v])=>{active=v.isIntersecting;queue()});io.observe(el)
   document.addEventListener('visibilitychange',queue)
   window.addEventListener('pointermove',move,{passive:true})
   still.addEventListener('change',handle)
   resize()
   return ()=>{cancelAnimationFrame(raf);ro.disconnect();io.disconnect()
      document.removeEventListener('visibilitychange',queue)
      window.removeEventListener('pointermove',move);still.removeEventListener('change',handle)}
 },[])
 return <canvas className="flow-ink" aria-hidden="true" ref={ref}/>
}
