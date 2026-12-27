import React, { useEffect, useId, useRef, useState } from "react";

import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion";

import { Plus, X, Ellipsis } from "lucide-react";

export function SegmentedControl({options=["Daily","Weekly","Monthly"]}){const[active,setActive]=useState(options[0]),id=useId();return <div className="segmented-control flex rounded-full p-1" style={{background:"#e4e4e4"}}>{options.map(o=><button key={o} onClick={()=>setActive(o)} className="relative rounded-full px-5 py-2 text-sm font-medium" style={{color:active===o?"#111":"#777"}}>{active===o&&<motion.span layoutId={id} className="absolute inset-0 rounded-full" style={{background:"#fff",boxShadow:"0 2px 8px rgba(0,0,0,.12)"}} transition={{type:"spring",stiffness:400,damping:32}}/>}<span className="relative">{o}</span></button>)}</div>}
