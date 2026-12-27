import React, { useEffect, useId, useRef, useState } from "react";

import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion";

import { Plus, X, Ellipsis } from "lucide-react";

function Button({asChild,children,...props}) { if(!asChild) return <button {...props}>{children}</button>; const child=React.Children.only(children); const merged={...child.props,...props,className:[child.props.className,props.className].filter(Boolean).join(" "),style:{...child.props.style,...props.style},onClick:(event)=>{child.props.onClick?.(event);props.onClick?.(event)}}; return React.cloneElement(child,merged); }

export function ImageAccordion({images}){const[active,setActive]=useState(0),reduce=useReducedMotion();return <div className="flex h-[230px] w-[360px] max-w-[calc(100%-40px)] gap-2">{images.map((image,i)=><Button asChild key={image.id} variant="ghost" className="relative h-full min-w-0 overflow-hidden rounded-lg bg-card p-0" aria-label={`Expand ${image.label}`} aria-pressed={active===i}><motion.button animate={{flex:active===i?5:1}} transition={reduce?{duration:0}:{type:"spring",stiffness:220,damping:25}} onPointerEnter={e=>{if(e.pointerType!=="touch")setActive(i)}} onFocus={()=>setActive(i)} onClick={()=>setActive(i)}><img src={image.src} alt={image.label} draggable={false} className="absolute inset-0 h-full w-full object-cover"/><motion.span animate={{opacity:active===i?1:0}} className="absolute bottom-3 left-3 rounded-full bg-card px-3 py-1 text-xs text-card-foreground">{image.label}</motion.span></motion.button></Button>)}</div>}
