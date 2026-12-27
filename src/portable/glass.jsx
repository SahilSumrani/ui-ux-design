import React, { useEffect, useId, useRef, useState } from "react";

import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion";

import { Plus, X, Ellipsis } from "lucide-react";

const ELLIPSE = "ellipse 400px 200px at 50% 0";

const W=300,H=188;

function Button({asChild,children,...props}) { if(!asChild) return <button {...props}>{children}</button>; const child=React.Children.only(children); const merged={...child.props,...props,className:[child.props.className,props.className].filter(Boolean).join(" "),style:{...child.props.style,...props.style},onClick:(event)=>{child.props.onClick?.(event);props.onClick?.(event)}}; return React.cloneElement(child,merged); }

export function GlassDissolveCard({brand="Baffle",holder="D. MORGAN"}) {
 const reduce=useReducedMotion(),[locked,setLocked]=useState(false),p=useSpring(0.25,{stiffness:60,damping:18}),mx=useMotionValue(.5),my=useMotionValue(.5);
 const rotY=useSpring(useTransform(mx,[0,1],[-14,14]),{stiffness:120,damping:16}),rotX=useSpring(useTransform(my,[0,1],[10,-10]),{stiffness:120,damping:16});
 const B=useTransform(p,v=>200-v*135),s=o=>useTransform(B,b=>`${Math.max(0,(b+o)*2)}px`),[g0,g1,g2,g3,g4,g5,g6]=[s(-30),s(10),s(50),s(130),s(230),s(330),s(430)],[m0,m1]=[s(-55),s(55)];
 const flow=useMotionTemplate`radial-gradient(${ELLIPSE}, transparent ${g0}, rgba(12,30,140,.85) ${g1}, #2f5be0 ${g2}, #e3e9f6 ${g3}, #d4def4 ${g4}, #5d80e6 ${g5}, transparent ${g6})`,glassMask=useMotionTemplate`radial-gradient(${ELLIPSE}, #000 ${m0}, transparent ${m1})`,ambient=useTransform(p,[0,1],[.35,.9]),px=useTransform(mx,v=>v*100),py=useTransform(my,v=>v*100),sheen=useMotionTemplate`radial-gradient(circle at ${px}% ${py}%, rgba(255,255,255,.18), transparent 55%)`;
 useEffect(()=>{p.set(locked?1:.25)},[locked,p]);
 return <div className="glass-inner relative grid h-full w-full place-items-center overflow-hidden" style={{background:"#020308",perspective:1000}} onPointerMove={e=>{if(e.pointerType!=="mouse")return;const r=e.currentTarget.getBoundingClientRect();mx.set((e.clientX-r.left)/r.width);my.set((e.clientY-r.top)/r.height);if(!locked)p.set(Math.min(1,Math.max(0,((e.clientY-r.top)/r.height)*1.5-.2)))}} onPointerLeave={()=>{mx.set(.5);my.set(.5);if(!locked)p.set(.25)}}>
 <motion.div aria-hidden className="pointer-events-none absolute -bottom-24 left-1/2 h-[55%] w-[130%] -translate-x-1/2 rounded-[50%]" style={{opacity:ambient,filter:"blur(40px)",background:"radial-gradient(ellipse at 50% 30%, rgba(200,214,245,.9), #3b62d9 45%, #0b1a6b 70%, transparent 80%)"}}/>
 <motion.div className="relative" style={{width:W,height:H,maxWidth:"82vw",rotateX:reduce?0:rotX,rotateY:reduce?0:rotY,transformStyle:"preserve-3d"}}>
 <div aria-hidden className="glass-flow pointer-events-none absolute left-1/2 top-0 h-[640px] w-[1000px] -translate-x-1/2" style={{filter:"blur(16px)",WebkitMaskImage:"linear-gradient(transparent 0, #000 70px)",maskImage:"linear-gradient(transparent 0, #000 70px)"}}><motion.div className="absolute inset-0" style={{background:flow,clipPath:`polygon(${500-W/2}px 0, ${500+W/2}px 0, ${500+W/2+14}px 45%, 100% 100%, 0 100%, ${500-W/2-14}px 45%)`}}/></div>
 <Button asChild variant="ghost" className="absolute inset-0 h-full w-full rounded-2xl p-0 hover:bg-transparent" aria-label={locked?"Restore card":"Dissolve card"} aria-pressed={locked}><motion.button onClick={()=>setLocked(l=>!l)}><motion.div className="glass-surface absolute inset-0 overflow-hidden rounded-2xl text-left" style={{WebkitMaskImage:glassMask,maskImage:glassMask,background:"linear-gradient(175deg, rgba(34,38,52,.82), rgba(8,12,34,.55) 70%)",border:"1px solid rgba(255,255,255,.55)",backdropFilter:"blur(14px) saturate(140%)",boxShadow:"inset 0 1px 0 rgba(255,255,255,.5), inset 0 -40px 60px -30px rgba(60,100,240,.6)"}}><motion.div className="absolute inset-0" style={{background:sheen}}/><div className="absolute left-6 top-[34%] h-9 w-12 rounded-md" style={{border:"1px solid rgba(255,255,255,.45)",backgroundImage:"linear-gradient(rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.35) 1px, transparent 1px)",backgroundSize:"100% 33%, 50% 100%"}}/><span className="absolute right-5 top-4" aria-label={brand} style={{color:"rgba(200,215,255,.07)",filter:"drop-shadow(0 1px 0 rgba(255,255,255,.9)) drop-shadow(0 -0.8px 0 rgba(255,255,255,.4)) drop-shadow(0.8px 0 0 rgba(255,255,255,.3)) drop-shadow(0 4px 8px rgba(0,0,0,.45)) drop-shadow(0 0 10px rgba(120,160,255,.35)"}}><BaffleLogo className="!h-7 !w-auto"/></span><span className="absolute bottom-5 left-6 font-mono text-[11px] tracking-[0.2em]" style={{color:"rgba(255,255,255,.7)"}}>•••• 4291 · {holder}</span></motion.div></motion.button></Button></motion.div>
 <span className="absolute bottom-4 left-4 z-20 font-mono text-[10px]" style={{color:"rgba(255,255,255,.6)"}}>{locked?"tap to restore":"hover to tilt · move down · tap to dissolve"}</span></div>
}

export function BaffleLogo({className="h-5 w-auto"}){return <svg viewBox="-4 0 88 146.4" fill="currentColor" aria-hidden="true" className={`shrink-0 ${className}`}><path d="M0.81 47.99 A40 40 0 1 1 79.19 47.99 A46.6 46.6 0 0 0 0.81 47.99 Z"/><path d="M0.81 98.41 A40 40 0 1 0 79.19 98.41 A46.6 46.6 0 0 1 0.81 98.41 Z"/><circle cx="40" cy="73.2" r="44"/></svg>}
