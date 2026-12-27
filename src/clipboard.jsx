import React,{useEffect,useRef,useState} from "react";
import {Copy,Check,FileText,AlertCircle} from "lucide-react";
import {makePrompt} from "./component-sources.js";

export async function copyText(text){
  if(typeof text!=="string"||!text.trim())return false;
  try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);return true}}catch{}
  const previous=document.activeElement,field=document.createElement("textarea");
  field.value=text;field.setAttribute("readonly","");field.style.cssText="position:fixed;left:-9999px;top:0";
  document.body.appendChild(field);field.focus();field.select();
  let success=false;try{success=document.execCommand("copy")}catch{}
  field.remove();previous?.focus?.();return success;
}
export function CopyAction({item,kind="code",label}){
  const [status,setStatus]=useState(""),[manual,setManual]=useState(null),timer=useRef(0),dialog=useRef(null),area=useRef(null);
  useEffect(()=>{if(manual!==null){dialog.current?.showModal();area.current?.select()}},[manual]);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  async function run(){
    const value=kind==="prompt"?makePrompt(item):item.files?.[0]?.code||item.code;
    const ok=await copyText(value);
    if(!ok){setManual(value||"");return}
    setStatus("Copied");clearTimeout(timer.current);
    timer.current=setTimeout(()=>setStatus(""),2200);
  }
  const Icon=status==="Copied"?Check:status==="Copy failed"?AlertCircle:kind==="prompt"?FileText:Copy;
  return <>
    <button type="button" className="motif-copy-action" onClick={run}><Icon size={14}/><span aria-live="polite">{status||label||(kind==="prompt"?"Copy prompt":"Copy code")}</span></button>
    {manual!==null&&<dialog ref={dialog} className="motif-copy-dialog" onClose={()=>setManual(null)}>
      <h2>Copy manually</h2><p>Your browser blocked clipboard access. Select the text and press Ctrl+C or Cmd+C.</p>
      <textarea ref={area} value={manual} readOnly aria-label="Text to copy" onFocus={e=>e.target.select()}/>
      <button className="motif-copy-action" onClick={()=>dialog.current?.close()}>Close</button>
    </dialog>}
  </>;
}
