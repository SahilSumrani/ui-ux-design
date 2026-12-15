import React, {useEffect, useRef, useState} from "react";
import {ArrowUp, Square, Paperclip, Copy, ChevronDown, Image, Link, Pencil, X} from "lucide-react";
import "./glow-prompt.css";

const palettes = {
  spectrum: ["#ff664d","#ffc341","#39dc83","#29a7ff","#795aff","#f34ba7"],
  ember: ["#d92c4b","#ff583c","#ffab32","#ffe184"],
  aurora: ["#28d88a","#28d9cf","#268eff","#6266ff"],
  dusk: ["#6946e8","#a94cf0","#f268bb"],
  mono: ["#929292","#ffffff"]
};
const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
function colorAt(colors,t){
  const n=Math.min(colors.length-1,Math.max(0,t)*(colors.length-1));
  const a=colors[Math.floor(n)],b=colors[Math.min(colors.length-1,Math.floor(n)+1)];
  return a.map((v,i)=>Math.round(v+(b[i]-v)*(n%1)));
}

export function GlowPromptButton({children,...props}){
  return <button type="button" className="gp-tool" {...props}>{children}</button>;
}

export function GlowPrompt({
  variant="dither",palette="spectrum",core="clear",glow=.6,pixel=5,blur=12,
  value,defaultValue="",onValueChange,onSubmit,busy=false,onStop,clearOnSubmit=true,
  placeholder="Ask anything…",rows=2,maxRows=8,leading,actions,footer,inputClassName,...formProps
}){
  const [local,setLocal]=useState(defaultValue),[focused,setFocused]=useState(false);
  const [pending,setPending]=useState(false);
  const text=value===undefined?local:value,working=busy||pending;
  const canvas=useRef(null),input=useRef(null),state=useRef({}),pulse=useRef(0);
  state.current={focused,working,variant,palette,core,glow,pixel,blur};
  function change(v){if(value===undefined)setLocal(v);onValueChange?.(v);pulse.current=1}
  useEffect(()=>{
    const el=input.current;if(!el)return;
    el.style.height="auto";
    const line=parseFloat(getComputedStyle(el).lineHeight)||24;
    el.style.height=Math.min(Math.max(el.scrollHeight,rows*line),maxRows*line)+"px";
    el.style.overflowY=el.scrollHeight>maxRows*line?"auto":"hidden";
  },[text,rows,maxRows]);
  useEffect(()=>{
    const c=canvas.current,ctx=c.getContext("2d");if(!ctx)return;
    const layer=document.createElement("canvas"),inkCtx=layer.getContext("2d");
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0,last=0,visible=true,time=0,energy=0;
    const paint=now=>{
      frame=0;if(!visible||document.hidden)return;
      if(now-last<32&&!reduced.matches){frame=requestAnimationFrame(paint);return}
      const dt=last?Math.min(64,now-last):32;last=now;time+=dt/1000;
      const s=state.current, dpr=Math.min(devicePixelRatio||1,2);
      const w=c.clientWidth,h=c.clientHeight;if(!w||!h){frame=requestAnimationFrame(paint);return}
      if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
      const target=s.working?1:s.focused?.63:.25;
      energy=reduced.matches?target:energy+(target-energy)*Math.min(1,dt/180);
      pulse.current=Math.max(0,pulse.current-dt/650);
      const colors=(Array.isArray(s.palette)?s.palette:palettes[s.palette]||palettes.spectrum).map(rgb);
      const t=reduced.matches?0:time*(s.working?2.8:.7), cell=Math.max(2,Number(s.pixel)||5);
      const height=Math.min(h*.85,19+energy*48+pulse.current*17);
      if(layer.width!==c.width||layer.height!==c.height){layer.width=c.width;layer.height=c.height}
      inkCtx.setTransform(dpr,0,0,dpr,0,0);inkCtx.clearRect(0,0,w,h);
      if(s.variant==="blur"){
        const gradient=ctx.createLinearGradient(0,0,w,0);
        colors.forEach((col,i)=>gradient.addColorStop(i/Math.max(1,colors.length-1),`rgb(${col.join(",")})`));
        ctx.save();ctx.filter=`blur(${Math.max(1,s.blur)}px)`;ctx.fillStyle=gradient;
        ctx.beginPath();ctx.moveTo(-20,h+10);
        for(let x=0;x<=w+20;x+=8)ctx.lineTo(x,h-height*(.75+.23*Math.sin(x/w*9-t)));
        ctx.lineTo(w+20,h+10);ctx.fill();ctx.restore();
      }else{
        for(let x=0,col=0;x<w;x+=cell,col++){
          const color=colorAt(colors,x/w);
          const swell=s.working?18*Math.exp(-Math.pow((x/w-((time*.65)%1))*7,2)):0;
          const wave=height*(.76+.2*Math.sin(x/w*10-t)+.11*Math.sin(x/w*19+t*.6))+swell;
          for(let y=h-cell,row=0;y>=h-height*1.2;y-=cell,row++){
            const depth=(h-y)/wave;
            const threshold=(bayer[(row%4)*4+col%4]+.5)/16;
            const ink=Math.min(1,Math.max(0,(1-depth)*3.2));
            if(ink<threshold)continue;
            const clear=Math.min(1,Math.max(0,(depth-.03)/(Math.max(.05,s.glow)*.65)));
            const alpha=(s.core==="white"?1:.15+.85*clear)*Math.min(1,ink*2);
            const tint=s.core==="white"?color.map(v=>Math.round(v+(255-v)*(1-depth)*.65)):color;
            inkCtx.fillStyle=`rgba(${tint.join(",")},${alpha})`;
            inkCtx.beginPath();inkCtx.roundRect(x+.5,y+.5,cell-1,cell-1,Math.min(1.4,cell/3));inkCtx.fill();
          }
        }
        ctx.save();ctx.globalAlpha=.8;ctx.filter=`blur(${Math.max(1,s.blur/2)}px)`;
        ctx.drawImage(layer,0,0,w,h);ctx.restore();
        ctx.drawImage(layer,0,0,w,h);
      }
      if(!reduced.matches)frame=requestAnimationFrame(paint);
    };
    const resume=()=>{cancelAnimationFrame(frame);last=0;if(visible&&!document.hidden)frame=requestAnimationFrame(paint)};
    const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;resume()});observer.observe(c);
    const resize=new ResizeObserver(resume);resize.observe(c);
    document.addEventListener("visibilitychange",resume);reduced.addEventListener("change",resume);resume();
    return()=>{cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();document.removeEventListener("visibilitychange",resume);reduced.removeEventListener("change",resume)};
  },[]);
  useEffect(()=>{if(matchMedia("(prefers-reduced-motion: reduce)").matches){window.dispatchEvent(new Event("resize"));}},[focused,working,text,variant,palette,core,glow,pixel,blur]);
  async function submit(e){
    e.preventDefault();
    if(working){onStop?.();return}
    if(!text.trim())return;
    try{
      const result=onSubmit?.(text);
      if(clearOnSubmit)change("");
      if(result&&typeof result.then==="function"){setPending(true);await result}
    }catch(error){console.error(error)}finally{setPending(false)}
  }
  return <div className="gp-wrap"><form {...formProps} className={`gp-form ${formProps.className||""}`} onSubmit={submit}>
    <canvas ref={canvas} className="gp-light" aria-hidden="true"/>
    <textarea ref={input} className={inputClassName} aria-label={placeholder} placeholder={placeholder} rows={rows} value={text}
      onChange={e=>change(e.target.value)} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
      onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form.requestSubmit()}}}/>
    <div className="gp-toolbar"><div>{leading}</div><div className="gp-actions">{actions}<button className="gp-send" type="submit" aria-label={working?"Stop":"Send"} disabled={!working&&!text.trim()}>{working?<Square size={16} fill="currentColor"/>:<ArrowUp size={20}/>}</button></div></div>
  </form>{footer&&<div className="gp-footer">{footer}</div>}</div>;
}

export function GlowPromptPreview({values={}}){
  const [files,setFiles]=useState([]),[busy,setBusy]=useState(false);
  const [drafts,setDrafts]=useState(3),[model,setModel]=useState("Motif Max");
  const [menu,setMenu]=useState(""),[link,setLink]=useState(""),[sketch,setSketch]=useState(false);
  const timer=useRef(null),picker=useRef(null),shot=useRef(null),drawing=useRef(false),board=useRef(null);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  function stop(){clearTimeout(timer.current);setBusy(false)}
  function send(){setBusy(true);timer.current=setTimeout(()=>setBusy(false),2400)}
  function addFiles(e){setFiles(old=>[...old,...Array.from(e.target.files||[]).map(f=>f.name)]);e.target.value=""}
  function draw(e){
    if(!drawing.current||!board.current)return;
    const c=board.current,r=c.getBoundingClientRect(),ctx=c.getContext("2d");
    ctx.fillStyle="#e8e8e8";ctx.beginPath();ctx.arc((e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height,2.5,0,Math.PI*2);ctx.fill();
  }
  const dropdown=(name,options,select)=><div className="gp-menu">{options.map(option=><button key={option} type="button" onClick={()=>{select(option);setMenu("")}}>{option}</button>)}</div>;
  return <div className="gp-preview">
    <input ref={picker} type="file" multiple hidden onChange={addFiles}/>
    <input ref={shot} type="file" accept="image/*" hidden onChange={addFiles}/>
    <GlowPrompt {...values} busy={busy} onStop={stop} onSubmit={send} placeholder="Describe a block, a page or a whole flow…"
      leading={<GlowPromptButton onClick={()=>picker.current?.click()}><Paperclip size={15}/> Files{files.length?` · ${files.length}`:""}</GlowPromptButton>}
      actions={<>
        <div className="gp-select"><GlowPromptButton aria-expanded={menu==="drafts"} onClick={()=>setMenu(menu==="drafts"?"":"drafts")}><Copy size={14}/> {drafts} drafts <ChevronDown size={13}/></GlowPromptButton>
          {menu==="drafts"&&dropdown("drafts",[1,2,3,4],setDrafts)}</div>
        <div className="gp-select"><GlowPromptButton aria-expanded={menu==="model"} onClick={()=>setMenu(menu==="model"?"":"model")}>{model} <ChevronDown size={13}/></GlowPromptButton>
          {menu==="model"&&dropdown("model",["Motif Max","Motif Fast"],setModel)}</div>
      </>}
      footer={<><span>Start from a screenshot, a link or a sketch for a closer match</span>
        <span className="gp-footer-actions"><button type="button" title="Screenshot" aria-label="Screenshot" onClick={()=>shot.current?.click()}><Image size={15}/></button>
        <button type="button" title="Link" aria-label="Link" onClick={()=>setMenu(menu==="link"?"":"link")}><Link size={15}/></button>
        <button type="button" title="Sketch" aria-label="Sketch" onClick={()=>setSketch(true)}><Pencil size={15}/></button></span></>}/>
    {menu==="link"&&<form className="gp-dialog-inline" onSubmit={e=>{e.preventDefault();if(link.trim()){setFiles(old=>[...old,link]);setLink("");setMenu("")}}}>
      <input aria-label="Reference URL" type="url" required placeholder="https://…" value={link} onChange={e=>setLink(e.target.value)}/><button>Add link</button></form>}
    {sketch&&<div className="gp-dialog-inline"><canvas ref={board} width="400" height="180" className="gp-sketch"
      onPointerDown={e=>{drawing.current=true;e.currentTarget.setPointerCapture(e.pointerId);draw(e)}}
      onPointerMove={draw} onPointerUp={()=>drawing.current=false} onPointerCancel={()=>drawing.current=false}/>
      <button onClick={()=>{setFiles(old=>[...old,"Sketch"]);setSketch(false)}}>Add sketch</button>
      <button aria-label="Close sketch" onClick={()=>setSketch(false)}><X size={14}/></button></div>}
  </div>;
}
