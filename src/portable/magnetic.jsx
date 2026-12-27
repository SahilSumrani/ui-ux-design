import React, { useEffect, useId, useRef, useState } from "react";

import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion";

import { Plus, X, Ellipsis } from "lucide-react";

export function MagneticButton({children="Hover me",strength=.4}){const ref=useRef(null),x=useSpring(useMotionValue(0),{stiffness:200,damping:15}),y=useSpring(useMotionValue(0),{stiffness:200,damping:15});const onMove=e=>{const r=ref.current.getBoundingClientRect();x.set((e.clientX-(r.left+r.width/2))*strength);y.set((e.clientY-(r.top+r.height/2))*strength)},reset=()=>{x.set(0);y.set(0)};return <motion.button ref={ref} onPointerMove={onMove} onPointerLeave={reset} style={{x,y,background:"#111",color:"#fff",boxShadow:"0 12px 30px -12px rgba(0,0,0,.5)"}} whileTap={{scale:.94}} className="rounded-full px-8 py-4 text-sm font-medium">{children}</motion.button>}
