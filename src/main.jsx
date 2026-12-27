import React, {useEffect, useMemo, useState} from "react";
import {createRoot} from "react-dom/client";
import {AnimatePresence,motion} from "framer-motion";
import {ArrowRight,Check,Code2,Copy,SlidersHorizontal,Search,Menu,ChevronRight,House,CreditCard,ArrowLeftRight,FolderOpen,Sun,Move3d,Magnet,PanelBottom,CircleDot,GalleryVerticalEnd,ScanSearch,MousePointer2,MoveRight,Upload as UploadIcon,Waves,ScanLine, X} from "lucide-react";
import {GlassDissolveCard,CardSwap,ImageFolders,TiltCard,MagneticButton,Dock,SegmentedControl,CircularSpread,ImageAccordion,ImageLens,ImageTrail,BaffleLogo} from "./components.jsx";
import {DaylightToggle} from "./daylight-toggle.jsx";
import {SlideConfirm} from "./slide-confirm.jsx";
import {Upload} from "./upload.jsx";
import {DistortionWaveDemo} from "./distortion-wave.jsx";
import {PrintButtonPreview, PrintButtonControls, printDefaults} from "./print-button-preview.jsx";
import printSource from "./print-button.tsx?raw";
import printCss from "./print-button.css?raw";
import {Printer} from "lucide-react";
import {GlowPromptPreview} from "./glow-prompt.jsx";
import glowSource from "./glow-prompt.jsx?raw";
import glowCss from "./glow-prompt.css?raw";
import {Sparkles, Timer} from "lucide-react";
import {IslandTimer} from "./island-timer.jsx";
import timerSource from "./timer-code/pasted.html?raw";
import timerCss from "./timer-code/library-card.css?raw";
import timerJs from "./timer-code/library-card.js?raw";
import {BorderBeamPreview} from "./border-beam-preview.jsx";
import {HomePage} from "./home.jsx";
import {attachSources} from "./component-sources.js";
import {copyText,CopyAction} from "./clipboard.jsx";
import daylightSource from "./sources/toggle-daylight.html?raw";
import slideConfirmSource from "./slide-confirm.jsx?raw";
import uploadSource from "./upload.jsx?raw";
import distortionWaveSource from "./distortion-wave.jsx?raw";
import distortionWaveCss from "./distortion-wave.css?raw";
import "./style.css";
const cardImages=[
 {id:"mountain",src:"/reference-assets/card-mountain-CpUb5EuW.jpg",label:"Mountain"},
 {id:"bloom",src:"/reference-assets/card-bloom-C3N1ySLe.jpg",label:"Bloom"},
 {id:"wings",src:"/reference-assets/card-wings-BrBI1JWl.jpg",label:"Wings"},
 {id:"petal",src:"/reference-assets/card-petal-BrdiR_-l.jpg",label:"Petal"}
];
const route="C:/Users/Sahil/Downloads/baffle_interactions.lovable.app/baffle-interactions.lovable.app/assets/routes-BPFs7HTC.js";
const glowUsage=`import { GlowPrompt, GlowPromptButton } from "./glow-prompt";
import "./glow-prompt.css";

<GlowPrompt
  placeholder="Describe a block, a page or a whole flow…"
  variant="dither"
  palette="spectrum"
  onSubmit={(text) => console.log(text)}
  leading={<GlowPromptButton>Files</GlowPromptButton>}
  footer="Start from a screenshot for a closer match"
/>`;
const data=[
 {id:"island-timer",title:"Modal open/close remix",subtitle:"Drag the ruler, start the timer, or click outside to compact the island.",code:timerSource,language:"HTML",filename:"timer.html",files:[{filename:"timer.html",language:"HTML",code:timerSource},{filename:"timer.css",language:"CSS",code:timerCss},{filename:"timer.js",language:"JS",code:timerJs}]},
 {id:"glow-prompt",title:"Glow Prompt",subtitle:"A glowing prompt bar with flowing, dithered colour and live typing feedback.",code:glowSource,language:"JSX",filename:"glow-prompt.jsx",files:[{filename:"glow-prompt.jsx",language:"JSX",code:glowSource},{filename:"glow-prompt.css",language:"CSS",code:glowCss}]},
 {id:"glass",title:"Glass Dissolve Card",subtitle:"Move down to disintegrate · tap to lock",code:""},
 {id:"swap",title:"Card Swap",subtitle:"Drag any card to reorder · tap to bring forward",code:""},
 {id:"folders",title:"Image Folders",subtitle:"Hover to peek · click to open and spread the files",code:""},
 {id:"daylight",title:"Daylight Toggle",subtitle:"Drag from day to night · a tiny world in motion",code:daylightSource,language:"HTML · CSS · JS",filename:"toggle-daylight.html"},
 {id:"tilt",title:"Tilt Card",subtitle:"Move your cursor over it",code:""},
 {id:"magnetic",title:"Magnetic Button",subtitle:"Get close",code:""},
 {id:"dock",title:"Dock",subtitle:"Hover across the icons",code:""},
 {id:"segmented",title:"Segmented Control",subtitle:"Click an option",code:""},
 {id:"spread",title:"Circular Spread",subtitle:"Spread · pick · gather",code:""},
 {id:"accordion",title:"Image Accordion",subtitle:"Hover or tap to unfold",code:""},
 {id:"lens",title:"Image Lens",subtitle:"Explore the details",code:""},
 {id:"trail",title:"Image Trail",subtitle:"Move or tap to leave a trace",code:""},
 {id:"slide-confirm",title:"Slide to Confirm",subtitle:"Drag to the end · release to confirm",code:slideConfirmSource,language:"JSX",filename:"slide-confirm.jsx"},
 {id:"upload",title:"Upload Dropzone",subtitle:"Drag a sample file into the dropzone",code:uploadSource,language:"JSX",filename:"upload.jsx"},
 {id:"distortion-wave",title:"Distortion waves",subtitle:"A colourful wave that carries one screen into the next. The screen pulls toward the button first, then the wave leaves from where it was touched, leaning that way, and leaves its colour on the edges. Vertical, horizontal and center. React and SwiftUI.",code:distortionWaveSource,language:"JSX",filename:"distortion-wave.jsx",files:[{filename:"distortion-wave.jsx",language:"JSX",code:distortionWaveSource},{filename:"distortion-wave.css",language:"CSS",code:distortionWaveCss}]},
 {id:"print-button",title:"Print Button",subtitle:"Print pages with an animated printer and a live page count",code:printSource,language:"TSX",filename:"print-button.tsx",files:[{filename:"print-button.tsx",language:"TSX",code:printSource},{filename:"print-button.css",language:"CSS",code:printCss}]},
 {id:"border-beam",title:"Border Beam",subtitle:"An animated glow that travels around an element's border",code:`import { BorderBeam } from 'border-beam';\n\n<BorderBeam size="md" colorVariant="colorful" strength={0.7}>\n  <YourCard>Content</YourCard>\n</BorderBeam>`,language:"JSX",filename:"border-beam.jsx"}
];
const componentIcons={"island-timer":Timer,"glow-prompt":Sparkles,glass:CreditCard,swap:ArrowLeftRight,folders:FolderOpen,daylight:Sun,tilt:Move3d,magnetic:Magnet,dock:PanelBottom,segmented:SlidersHorizontal,spread:CircleDot,accordion:GalleryVerticalEnd,lens:ScanSearch,trail:MousePointer2,"slide-confirm":MoveRight,upload:UploadIcon,"distortion-wave":Waves,"border-beam":ScanLine,"print-button":Printer};
const introPages=[{id:"introduction",title:"Introduction",subtitle:"Interactive components built for useful, tactile moments.",icon:House},{id:"accessibility",title:"Accessibility",subtitle:"Keyboard friendly controls and motion that respects your preferences.",icon:Check}];
const componentOptions={"distortion-wave":[["type","vertical · center"],["revealed","boolean"],["source","element · ref · rect"],["overlay","ReactNode"],["palette","colorful · green · ocean · sunset · mono · hex"],["waveStyle","wave motion settings"],["cornerRadius","number"],["scrub","0–1 · null"],["onFinish","callback"],["live","boolean · animations"],["resolution","number"],["prewarm","boolean"],["reducedMotion","system · always · never"],["ref methods","play · reverse · reset · prepare"]],"slide-confirm":[["speed","0–100"],["width","220–380px"],["corner","0–28px"],["theme","light · dark"],["stroke","boolean"]],upload:[["speed","0–100"],["bounce","0–100"],["corner","0–32px"],["fill","light · dark"],["stroke","boolean"]]};
componentOptions["print-button"] = [["label / printingLabel / doneLabel","string"],["pages","number"],["printed","number · controlled progress"],["pageDuration / resetAfter","seconds"],["successColor","CSS colour"],["size","sm · md · lg"],["onPrint / onCancel / onDone","callbacks"]];
const printUsage = `import { PrintButton } from "./print-button";\n\n<PrintButton\n  label="Print"\n  printingLabel="Printing"\n  doneLabel="Printed"\n  pages={5}\n  pageDuration={1.1}\n  resetAfter={3}\n  successColor="#16a34a"\n  size="md"\n  onPrint={() => {}}\n  onCancel={() => {}}\n  onDone={() => {}}\n/>`;
const distortionUsage=`import { useRef, useState } from "react";
import { DistortionWave } from "distortion-waves";

function Transfer() {
  const [sent, setSent] = useState(false);
  const button = useRef(null);

  return (
    <DistortionWave
      revealed={sent}
      source={button}
      revealedContent={<Receipt />}
      overlay={
        <button ref={button} onClick={() => setSent(true)}>
          Confirm
        </button>
      }
      style={{ width: 620, borderRadius: 28, overflow: "hidden" }}
    >
      <Review />
    </DistortionWave>
  );
}

// Set revealed back to false to collapse the wave into the source.
// A click on the source leans the wave toward the pointer.`;
const getDistortionUsage=type=>type==="vertical"?distortionUsage:distortionUsage.replace("revealed={sent}",`type="${type}"\n      revealed={sent}`);
function DistortionWaveGuide(){return <div className="dw-api-notes">
 <h3>Requirements</h3>
 <p>React 18+. One clear WebGL2 canvas over your own markup: Chrome, Safari and Firefox. Without WebGL2, and under Reduce Motion, the wave is a crossfade.</p>
 <p>Both views are your own DOM, laid on top of each other; the element takes the size of the larger. Give them an opaque background. The wave bends a picture of them, taken ahead of the run, so what animates inside a view stands still while it passes. Put the button that starts it, a spinner or a video in <code>overlay</code>, which stays live above the wave. Images and fonts from another origin need CORS to be in the picture; iframes are left out.</p>
 <h3>Types</h3>
 <p>Up the element from a button at the bottom (the default):</p>
 <pre><code>{'<DistortionWave revealed={sent} source={button} revealedContent={<Receipt />}> … </DistortionWave>'}</code></pre>
 <p>A ring out from an avatar or icon, held sharp at its centre:</p>
 <pre><code>{'<DistortionWave type="center" revealed={done} source={avatar} revealedContent={<Sheet done />} />'}</code></pre>
 <p>One view carries itself. Start it from a ref with <code>play({'{ source: button }'})</code>.</p>
 <h3>Options</h3>
 <dl className="dw-option-list">
  <div><dt><code>type</code></dt><dd><code>"vertical"</code> (default), <code>"horizontal"</code> or <code>"center"</code>; each has tuned defaults.</dd></div>
  <div><dt><code>revealed</code> and <code>revealedContent</code></dt><dd>Sends the wave when true and collapses it into the source when false. <code>revealedContent</code> is the view it leaves behind; without one, the wave carries the element into itself.</dd></div>
  <div><dt><code>source</code> and <code>focus</code></dt><dd><code>source</code> accepts an element, ref or rect. Without one, the wave starts from the control just pressed. <code>focus</code> is the point it leans toward (by default, where the source was clicked).</dd></div>
  <div><dt><code>overlay</code></dt><dd>Stays above the wave, live and unbent over both views.</dd></div>
  <div><dt><code>palette</code></dt><dd><code>"colorful"</code>, <code>"green"</code>, <code>"ocean"</code>, <code>"sunset"</code>, <code>"mono"</code>, one hex colour, or a custom palette.</dd></div>
  <div><dt><code>waveStyle</code></dt><dd>Motion settings such as <code>anticipation</code>, <code>travel</code>, <code>returnSpeed</code>, <code>amplitude</code>, <code>lensWidth</code>, <code>aberration</code>, <code>blur</code>, <code>rimWidth</code>, <code>particleCount</code> and <code>orientation</code>. Lengths are points on a 393 × 852 screen and scale with the element.</dd></div>
  <div><dt><code>cornerRadius</code></dt><dd>Sets the corners the colour follows. Defaults to the element's own border radius.</dd></div>
  <div><dt><code>scrub</code> and <code>onFinish</code></dt><dd><code>scrub</code> holds progress from 0–1. <code>onFinish(revealed)</code> fires once the wave has left and the edges have cleared; it does not fire for a run turned back.</dd></div>
  <div><dt><code>live</code></dt><dd><code>true</code> (default) pictures a view again when its DOM changes during the wave; <code>"animations"</code> does so every frame while something animates (costly); <code>false</code> never refreshes it.</dd></div>
  <div><dt><code>resolution</code>, <code>prewarm</code> and <code>reducedMotion</code></dt><dd><code>resolution</code> sets canvas pixels per CSS pixel (defaults to the display's). <code>prewarm</code> takes the first picture when the browser is idle after mounting (on by default). <code>reducedMotion</code> is <code>"system"</code>, <code>"always"</code> or <code>"never"</code>.</dd></div>
  <div><dt><code>ref</code></dt><dd>Provides <code>play({'{ source, focus }'})</code>, <code>reverse()</code>, <code>reset()</code> and <code>prepare()</code>.</dd></div>
 </dl>
 <h3>License</h3><p>Distortion Waves is MIT licensed.</p>
</div>}
const borderBeamPrompt=`Add the Beam effect from Libraries.dev to my React app.

Install:
npm install border-beam

Usage:
import { BorderBeam } from 'border-beam';

<BorderBeam size="md" colorVariant="colorful" strength={0.7}>
  <YourCard>Content</YourCard>
</BorderBeam>

Props:
- size: "md" | "sm" | "line" | "pulse-inner" | "pulse-outside"
- colorVariant: "colorful" | "mono" | "ocean" | "sunset"
- strength: 0-1, glow intensity
- active: boolean, pauses the animation when false
- theme: "light" | "dark"

Beam wraps a child element and rides an animated glow around its border.
It ships zero runtime dependencies and needs React 18 or newer.
Docs: https://libraries.dev/beam.html`;
attachSources(data);
data.find(i=>i.id==="glow-prompt").usage=glowUsage;
data.find(i=>i.id==="print-button").usage=printUsage;
function Preview({id,slideProps,uploadProps,waveProps,beamProps,printProps,glowProps}){if(id==="island-timer")return <IslandTimer/>;if(id==="glow-prompt")return <GlowPromptPreview values={glowProps}/>;if(id==="print-button")return <PrintButtonPreview values={printProps}/>;if(id==="glass")return <GlassDissolveCard/>;if(id==="swap")return <CardSwap cards={cardImages} autoplay={3200}/>;if(id==="folders")return <ImageFolders images={cardImages}/>;if(id==="daylight")return <DaylightToggle/>;if(id==="tilt")return <TiltCard src={cardImages[2].src} label="Wings"/>;if(id==="magnetic")return <MagneticButton>Get started</MagneticButton>;if(id==="dock")return <Dock items={[...cardImages,{id:"ridge",src:cardImages[0].src,label:"Ridge"}]}/>;if(id==="segmented")return <SegmentedControl/>;if(id==="spread")return <CircularSpread images={cardImages}/>;if(id==="accordion")return <ImageAccordion images={cardImages}/>;if(id==="lens")return <ImageLens src={cardImages[1].src} label="Bloom"/>;if(id==="slide-confirm")return <SlideConfirm {...slideProps}/>;if(id==="upload")return <Upload {...uploadProps}/>;if(id==="distortion-wave")return <DistortionWaveDemo key={waveProps?.type} {...waveProps}/>;if(id==="border-beam")return <BorderBeamPreview values={beamProps}/>;return <ImageTrail images={cardImages}/>}
const TOKEN=/\/\*[\s\S]*?\*\/|\/\/[^\n]*|`(?:\\.|[^`])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:export|default|import|from|function|return|const|let|var|if|else|new|type|interface|extends|async|await|true|false|null)\b|\b\d+(?:\.\d+)?\b/g;
function highlight(source){const parts=[];let start=0;for(const match of source.matchAll(TOKEN)){if(match.index>start)parts.push(source.slice(start,match.index));const token=match[0],kind=/^(\/\/|\/\*)/.test(token)?"comment":/^[`"']/.test(token)?"string":/^\d/.test(token)?"number":"keyword";parts.push(<span className={`syntax-${kind}`} key={match.index}>{token}</span>);start=match.index+token.length}if(start<source.length)parts.push(source.slice(start));return parts}
function CodePanel({item,onClose,activeFile,onFileChange}){const files=item.files||[{filename:item.filename||`${item.title.toLowerCase().replaceAll(" ","-")}.tsx`,language:item.language||"TSX",code:item.code}],current=files.find(file=>file.filename===activeFile)||files[0],code=useMemo(()=>current.code,[current.code]);if(item.id==="island-timer")return <div className="timer-code-panel"><TimerSourceViewer files={files}/></div>;return <motion.div className="code-panel" initial={{rotateY:-75,opacity:0}} animate={{rotateY:0,opacity:1}} exit={{rotateY:75,opacity:0}} transition={{duration:.35}}>{files.length>1&&<div className="code-file-tabs">{files.map(file=><button key={file.filename} className={current.filename===file.filename?"active":""} onClick={()=>onFileChange(file.filename)}>{file.filename}</button>)}</div>}<div className="code-bar"><span>{current.language} <b>·</b> {current.filename}</span></div><pre><code>{highlight(code)}</code></pre><div className="code-help">{item.id==="daylight"?"MIT · @Lattice_Node":item.id==="slide-confirm"?"Motion component · usage included":item.id==="distortion-wave"?"MIT · distortion-waves · single file":"ZIP source"} <button onClick={onClose}>Back to preview <ArrowRight size={12}/></button></div></motion.div>}
function SlideControls({values,onChange}){return <div className="slide-controls" aria-label="Slide to Confirm settings"><div className="slide-control-head"><span>Customize</span><div className="slide-segment"><button className={values.theme==="light"?"active":""} onClick={()=>onChange("theme","light")}>Light</button><button className={values.theme==="dark"?"active":""} onClick={()=>onChange("theme","dark")}>Dark</button></div></div><div className="slide-control-head"><span>Stroke</span><div className="slide-segment"><button className={!values.stroke?"active":""} onClick={()=>onChange("stroke",false)}>Off</button><button className={values.stroke?"active":""} onClick={()=>onChange("stroke",true)}>On</button></div></div>{[["speed","Speed",0,100],["width","Width",220,380],["corner","Corner",0,28]].map(([key,label,min,max])=><label className="slide-range" key={key}><span>{label}</span><input aria-label={label} type="range" min={min} max={max} value={values[key]} onChange={event=>onChange(key,Number(event.target.value))}/><output>{values[key]}{key==="width"?"px":""}</output></label>)}</div>}
function UploadControls({values,onChange}){return <div className="slide-controls" aria-label="Upload Dropzone settings"><div className="slide-control-head"><span>Fill</span><div className="slide-segment"><button className={values.fill==="light"?"active":""} onClick={()=>onChange("fill","light")}>Light</button><button className={values.fill==="dark"?"active":""} onClick={()=>onChange("fill","dark")}>Dark</button></div></div><div className="slide-control-head"><span>Stroke</span><div className="slide-segment"><button className={!values.stroke?"active":""} onClick={()=>onChange("stroke",false)}>Off</button><button className={values.stroke?"active":""} onClick={()=>onChange("stroke",true)}>On</button></div></div>{[["speed","Speed",0,100],["bounce","Bounce",0,100],["corner","Corner",0,32]].map(([key,label,min,max])=><label className="slide-range" key={key}><span>{label}</span><input aria-label={label} type="range" min={min} max={max} value={values[key]} onChange={event=>onChange(key,Number(event.target.value))}/><output>{values[key]}{key==="corner"?"px":""}</output></label>)}</div>}
function WaveControls({values,onChange}){const types=[["vertical","Vertical"],["center","Center"]];return <div className="wave-controls" aria-label="Distortion Waves customization"><section className="wave-control-group"><h3>Type</h3><div className="wave-type-grid">{types.map(([value,label])=><button key={value} className={values.type===value?"active":""} aria-pressed={values.type===value} onClick={()=>onChange("type",value)}>{label}</button>)}</div><p>Choose how the wave travels through the component.</p></section></div>}
function GlowControls({values,onChange}){
 const defaults={variant:"dither",palette:"spectrum",core:"clear",glow:.6,pixel:5,blur:12};
 const choose=(key,label,options)=><section className="wave-control-group"><h3>{label}</h3><div className="wave-type-grid">{options.map(option=><button key={option} className={values[key]===option?"active":""} aria-pressed={values[key]===option} onClick={()=>onChange(key,option)}>{option}</button>)}</div></section>;
 return <div className="wave-controls" aria-label="Glow Prompt settings">
 {choose("palette","Palette",["spectrum","ember","aurora","dusk","mono"])}
 {choose("variant","Variant",["dither","blur"])}
 {choose("core","Core",["clear","white"])}
 {[["glow","Glow",0,1,.05],["pixel","Pixel",2,12,1],["blur","Blur",1,30,1]].map(([key,label,min,max,step])=><section className="wave-control-group" key={key}><h3>{label}</h3><label className="beam-strength"><input aria-label={label} type="range" min={min} max={max} step={step} value={values[key]} onChange={e=>onChange(key,Number(e.target.value))}/><output>{values[key]}</output></label></section>)}
 <button className="dt-copy-prompt" onClick={()=>Object.entries(defaults).forEach(([key,value])=>onChange(key,value))}>Reset</button>
 </div>;
}
function BorderBeamControls({values,onChange}){
 const choose=(key,label,items)=><section className="wave-control-group" key={key}><h3>{label}</h3><div className="wave-type-grid">{items.map(([value,name])=><button key={value} className={values[key]===value?"active":""} aria-pressed={values[key]===value} onClick={()=>onChange(key,value)}>{name}</button>)}</div></section>;
 return <div className="wave-controls" aria-label="Border Beam settings">
  {choose("size","Type",[["md","Large"],["line","Line"],["sm","Small"],["pulse-inner","Pulse inner"],["pulse-outside","Pulse outside"]])}
  {choose("colorVariant","Color",[["colorful","Colorful"],["mono","Mono"],["ocean","Ocean"],["sunset","Sunset"]])}
  {choose("theme","Theme",[["dark","Dark"],["light","Light"]])}
  <section className="wave-control-group"><h3>Strength</h3><label className="beam-strength"><input aria-label="Strength" type="range" min="0" max="1" step="0.05" value={values.strength} onChange={event=>onChange("strength",Number(event.target.value))}/><output>{Math.round(values.strength*100)}%</output></label></section>
  {choose("active","Animation",[[true,"On"],[false,"Off"]])}
 </div>;
}

function SourceLine({line,language}) {
  const pattern=language==="HTML"
    ? /<!--.*?-->|"[^"]*"|'[^']*'|<\/?[\w!-]+|\b[\w:-]+(?==)|\/?>/g
    : /\/\*.*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|#[\da-fA-F]{3,8}\b|\b(?:const|let|var|function|return|if|else|new|class|this|true|false|null|for|of|try|catch|import|export|default)\b|\b\d+(?:\.\d+)?(?:ms|px|em|s)?\b/g;
  const out=[]; let end=0;
  for(const m of line.matchAll(pattern)){
    if(m.index>end)out.push(line.slice(end,m.index));
    const t=m[0],kind=t.startsWith("<!--")||t.startsWith("/*")||t.startsWith("//")?"comment":
      /^["'`]/.test(t)?"string":/^\d|^#/.test(t)?"number":
      t.startsWith("<")||t.startsWith(">")||t.startsWith("</")?"tag":"keyword";
    out.push(<span key={m.index} className={"syntax-"+kind}>{t}</span>);end=m.index+t.length;
  }
  if(end<line.length)out.push(line.slice(end));
  return out;
}

function TimerSourceViewer({files}) {
  const [selected,setSelected]=useState(0),[copied,setCopied]=useState(false);
  const file=files[selected];
  useEffect(()=>{if(!copied)return;const id=window.setTimeout(()=>setCopied(false),1500);return()=>clearTimeout(id)},[copied]);
  return <div className="timer-source-viewer">
    <div className="timer-source-head">
      <div className="timer-source-tabs" role="tablist" aria-label="Source language">
        {files.map((entry,index)=><button key={entry.filename} role="tab" aria-selected={selected===index}
          className={selected===index?"active":""} onClick={()=>{setSelected(index);setCopied(false)}}>{entry.language}</button>)}
      </div>
      <button className="timer-source-copy" onClick={async()=>{if(await copyText(file.code))setCopied(true)}}><Copy size={14}/>{copied?"Copied":"Copy"}</button>
    </div>
    <div className="timer-source-scroll" key={file.filename} tabIndex={0} role="tabpanel" aria-label={file.filename}>
      <pre><code>{file.code.replace(/\n$/,"").split("\n").map((line,index)=>
        <span className="timer-source-line" key={index}><span className="timer-line-number" aria-hidden="true">{index+1}</span><span><SourceLine line={line} language={file.language}/>{"\u200b"}</span></span>
      )}</code></pre>
    </div>
  </div>;
}

function TimerSourceSection({files}) {
  return <section id="install" className="install-section timer-install">
    <div className="install-heading"><div><span className="section-kicker">SOURCE</span><h2>Component code</h2></div></div>
    <TimerSourceViewer files={files}/>
  </section>;
}

function SourceFiles({files}){const [selected,setSelected]=useState(0),[copied,setCopied]=useState(false),file=files[selected];async function copy(){if(await copyText(file.code)){setCopied(true);window.setTimeout(()=>setCopied(false),1400)}}return <div className="source-files"><div className="source-file-tabs">{files.map((entry,index)=><button key={entry.filename} className={selected===index?"active":""} aria-pressed={selected===index} onClick={()=>setSelected(index)}>{entry.filename}</button>)}<button className="source-copy" onClick={copy}><Copy size={13}/>{copied?"Copied":"Copy file"}</button></div><pre><code>{file.code}</code></pre></div>}
function Card({item,waveValues,beamValues,printValues,glowValues}){
 const [code,setCode]=useState(false),[customize,setCustomize]=useState(false),[copied,setCopied]=useState(false),[replay,setReplay]=useState(0),[activeFile,setActiveFile]=useState(item.files?.[0]?.filename||"");
 const [slideValues,setSlideValues]=useState({speed:50,width:280,corner:28,theme:"dark",stroke:false});
 const [uploadValues,setUploadValues]=useState({speed:50,bounce:40,corner:20,fill:"dark",stroke:false});
 const liveItem=useMemo(()=>{
  if(item.id==="slide-confirm"){const usage=` * Use: <SlideConfirm corner={${slideValues.corner}} speed={${slideValues.speed}} width={${slideValues.width}} theme="${slideValues.theme}" stroke={${slideValues.stroke}} />`;return {...item,code:item.code.replace(/^ \* Use:.*$/m,usage)}}
  if(item.id==="upload"){const usage=` * Use: <Upload speed={${uploadValues.speed}} bounce={${uploadValues.bounce}} corner={${uploadValues.corner}} fill="${uploadValues.fill}" stroke={${uploadValues.stroke}} />`;return {...item,code:item.code.replace(/^ \* Use:.*$/m,usage)}}
  if(item.id==="distortion-wave"){const usage=` * Use: <DistortionWaveDemo type="${waveValues.type}" />`;return {...item,code:item.code.replace(/^ \* Use:.*$/m,usage)}}
  return item;
 },[item,slideValues,uploadValues,waveValues]);
 const updateSlide=(key,value)=>setSlideValues(current=>({...current,[key]:value}));
 const updateUpload=(key,value)=>setUploadValues(current=>({...current,[key]:value}));
 async function copy(){const source=liveItem.files?.find(file=>file.filename===activeFile)?.code||liveItem.code;if(await copyText(source)){setCopied(true);setTimeout(()=>setCopied(false),1400)}else setCode(true)}
 const canCustomize=item.id==="slide-confirm"||item.id==="upload";
 return <article className="show-card"><div className="stage"><div className="stage-tools">{item.id!=="island-timer"&&<div className="stage-switch"><button className={!code?"selected":""} aria-label="Preview" onClick={()=>setCode(false)}><span className="cube-icon">◇</span></button><button className={code?"selected":""} aria-label="Code" onClick={()=>setCode(true)}><Code2 size={13}/></button>{canCustomize&&<button className={customize?"selected":""} aria-label="Customize" aria-pressed={customize} onClick={()=>setCustomize(value=>!value)}><SlidersHorizontal size={13}/></button>}</div>}<button className="stage-copy" aria-label="Copy code" title="Copy code" onClick={copy}>{copied?<Check size={13}/>:<Copy size={13}/>}</button></div><AnimatePresence mode="wait">{code?<CodePanel key="code" item={liveItem} activeFile={activeFile} onFileChange={setActiveFile} onClose={()=>setCode(false)}/>:<motion.div key={replay} className={`stage-preview ${item.id}`} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><Preview id={item.id} slideProps={slideValues} uploadProps={uploadValues} waveProps={waveValues} beamProps={beamValues} printProps={printValues} glowProps={glowValues}/></motion.div>}</AnimatePresence>{item.id==="slide-confirm"&&customize&&<SlideControls values={slideValues} onChange={updateSlide}/ >}{item.id==="upload"&&customize&&<UploadControls values={uploadValues} onChange={updateUpload}/>}<button className="stage-replay" aria-label={item.id==="distortion-wave"?"Play":"Replay"} onClick={()=>{document.activeElement?.blur?.();if(item.id==="distortion-wave"){const action=document.querySelector(".distortion-page .dw-action");if(action&&action.textContent.trim()!=="Done"){action.click();return}}setReplay(v=>v+1)}}><span>{item.id==="distortion-wave"?"Play":"↻"}</span></button></div><div className="component-caption"><h2>{item.title}</h2><p>{item.subtitle}</p></div></article>
}
function LibraryApp(){
 const [path,setPath]=useState(()=>window.location.pathname),[query,setQuery]=useState(""),[mobileOpen,setMobileOpen]=useState(false);
 const [waveValues,setWaveValues]=useState({type:"vertical"});
 const [printValues,setPrintValues]=useState(printDefaults);
 const [glowValues,setGlowValues]=useState({variant:"dither",palette:"spectrum",core:"clear",glow:.6,pixel:5,blur:12});
 const updateGlow=(key,value)=>setGlowValues(current=>({...current,[key]:value}));
 const updatePrint=(key,value)=>setPrintValues(current=>({...current,[key]:value}));
 const [beamValues,setBeamValues]=useState({size:"md",colorVariant:"colorful",strength:.7,active:true,theme:"dark"});
 const updateWave=(key,value)=>setWaveValues(current=>({...current,[key]:value}));
 const updateBeam=(key,value)=>setBeamValues(current=>({...current,[key]:value}));
 useEffect(()=>{const pop=()=>setPath(window.location.pathname);window.addEventListener("popstate",pop);return()=>window.removeEventListener("popstate",pop)},[]);
 const activeId=path.match(/^\/components\/([^/]+)/)?.[1]||null;
 const active=data.find(item=>item.id===activeId);
 const intro=path==="/introduction"?introPages[0]:path==="/accessibility"?introPages[1]:null;
 const visible=data.filter(item=>item.title.toLowerCase().includes(query.trim().toLowerCase()));
 const index=data.findIndex(item=>item.id===active?.id);
 const [detailTab,setDetailTab]=useState("preview"),[promptCopied,setPromptCopied]=useState(false);
 const go=(href,event)=>{if(event.metaKey||event.ctrlKey||event.button!==0)return;event.preventDefault();window.history.pushState({},"",href);setPath(window.location.pathname);setMobileOpen(false);window.scrollTo({top:0,behavior:"smooth"})};
 const href=item=>`/components/${item.id}`;
 if(!active&&!intro)return <HomePage data={data} icons={componentIcons} Preview={Preview} cardImages={cardImages} go={go} href={href} previews={{slideProps:{speed:50,width:280,corner:28,theme:"dark",stroke:false},uploadProps:{speed:50,bounce:40,corner:20,fill:"dark",stroke:false},waveProps:waveValues,beamProps:beamValues}}/>;
 return <div className={`library-app ${active?.id==="distortion-wave"?"distortion-page":""}`}>
  <header className="library-topbar"><button className="mobile-menu" aria-label="Open component menu" onClick={()=>setMobileOpen(true)}><Menu size={19}/></button><a href="/" onClick={e=>go("/",e)} className="library-brand"><BaffleLogo/><span>motif</span><i>/</i><span>interactions</span></a><div className="topbar-right"><span className="count-pill"><span className="status-dot"/>{data.length} components</span></div></header>
  {mobileOpen&&<button className="sidebar-scrim" aria-label="Close menu" onClick={()=>setMobileOpen(false)}/>}
  <aside className={`library-sidebar ${mobileOpen?"open":""}`} aria-label="Component navigation">
   <div className="sidebar-group-label">Getting started</div>
   {introPages.map(({id,title,icon:Icon})=><a key={id} href={`/${id}`} onClick={e=>go(`/${id}`,e)} className={`sidebar-page ${intro?.id===id?"active":""}`}><span className="nav-icon"><Icon size={16}/></span>{title}</a>)}
   <div className="sidebar-group-label">Components</div>
   <a href="/components" onClick={e=>go("/components",e)} className={`sidebar-home ${!active?"current":""}`}><House size={17}/> All components</a>
   <div className="sidebar-section"><div className="sidebar-label"><span>Components</span></div>
    <label className="sidebar-search"><Search size={14}/><input aria-label="Search components" placeholder="Find a component" value={query} onChange={e=>setQuery(e.target.value)}/><kbd>/</kbd></label>
    <nav className="component-nav">{visible.map(item=>{const Icon=componentIcons[item.id];return <a key={item.id} href={href(item)} onClick={e=>go(href(item),e)} className={activeId===item.id?"active":""}><span className="nav-icon"><Icon size={16} strokeWidth={1.7}/></span><span className="nav-title">{item.title}</span>{activeId===item.id&&<ChevronRight size={14}/>}</a>})}{visible.length===0&&<p className="no-results">No matching components.</p>}</nav>
   </div>
  </aside>
  <main className="library-main">
   {intro?<><div className="detail-heading"><div><span className="section-kicker">GETTING STARTED</span><h1>{intro.title}</h1><p>{intro.subtitle}</p></div></div><section className="intro-card"><h2>{intro.id==="introduction"?"Explore Motif":"Built for everyone"}</h2><p>{intro.id==="introduction"?"Try every interaction in its playground, then open the source panel to copy and adapt it in your React project.":"Use Tab and Enter to operate controls. Animations follow your reduced motion preference, and interactive elements keep a visible keyboard focus."}</p><a href="/components" onClick={e=>go("/components",e)}>Browse components <ArrowRight size={14}/></a></section></>:!active?<>
    <div className="page-eyebrow"><span className="eyebrow-line"/> COMPONENT LIBRARY <span className="eyebrow-count">{data.length} INTERACTIONS</span></div>
    <section className="catalog-hero"><div><h1>Motion, made<br/><span>tangible.</span></h1><p>Explore tactile React components. Open any interaction to preview it, tune its settings, and copy the code.</p><a className="browse-button" href="#component-list" onClick={e=>{e.preventDefault();document.getElementById("component-list")?.scrollIntoView({behavior:"smooth"})}}>Browse components <ArrowRight size={15}/></a></div><div className="hero-art" aria-hidden="true"><div className="hero-ring ring-one"/><div className="hero-ring ring-two"/><div className="hero-core"><BaffleLogo/><span>motion<br/>in every<br/>detail</span></div><span className="hero-orbit orbit-one"/><span className="hero-orbit orbit-two"/><span className="hero-orbit orbit-three"/></div></section>
    <section id="component-list" className="catalog-section"><div className="catalog-heading"><div><span className="section-kicker">THE COLLECTION</span><h2>All components <span>{String(data.length).padStart(2,"0")}</span></h2></div><p>Choose a component to open its live playground.</p></div><div className="catalog-grid">{data.map(item=>{const Icon=componentIcons[item.id];return <a className="catalog-card" href={href(item)} key={item.id} onClick={e=>go(href(item),e)}><span className="catalog-card-top"><span className="catalog-card-icon"><Icon size={17} strokeWidth={1.7}/></span><span className="catalog-arrow"><ArrowRight size={15}/></span></span><span className="catalog-card-title">{item.title}</span><span className="catalog-card-desc">{item.subtitle}</span><span className="catalog-card-meta"><span className="catalog-dot"/> INTERACTIVE COMPONENT</span></a>})}</div></section>
    <footer className="library-footer"><span>motif / interactions</span><span>Thoughtful motion for the details that matter.</span><span>© 2026</span></footer>
   </>:<>
    {active.id!=="distortion-wave"&&<div className="detail-breadcrumb"><a href="/components" onClick={e=>go("/components",e)}>Components</a><ChevronRight size={13}/><span>{active.title}</span></div>}
    <section className={`detail-heading ${active.id==="distortion-wave"?"dw-detail-heading":""}`}><div>{active.id==="distortion-wave"&&<span className="dw-title-icon"><Waves size={20}/></span>}{active.id!=="distortion-wave"&&<span className="section-kicker">INTERACTIVE COMPONENT</span>}<h1>{active.title}</h1><p>{active.id==="distortion-wave"?active.subtitle:`${active.subtitle}. Preview the interaction, then open the code tab to copy its source.`}</p></div><span className="detail-arrows"><a aria-label="Previous component" href={href(data[(data.findIndex(i=>i.id===active.id)+data.length-1)%data.length])} onClick={e=>go(href(data[(data.findIndex(i=>i.id===active.id)+data.length-1)%data.length]),e)}><ArrowRight size={15} style={{transform:"scaleX(-1)"}}/></a><a aria-label="Next component" href={href(data[(data.findIndex(i=>i.id===active.id)+1)%data.length])} onClick={e=>go(href(data[(data.findIndex(i=>i.id===active.id)+1)%data.length]),e)}><ArrowRight size={15}/></a></span></section>
    <div className="motif-detail-actions"><CopyAction item={active}/><CopyAction item={active} kind="prompt"/></div>
    <div className="detail-tabs"><div className="dt-left"><button className={`dt-pill ${detailTab==="preview"?"active":""}`} aria-pressed={detailTab==="preview"} onClick={()=>setDetailTab("preview")}>Preview</button><button className={`dt-pill ${detailTab==="install"?"active":""}`} aria-pressed={detailTab==="install"} onClick={()=>setDetailTab("install")}>Install</button></div><div className="dt-right">{active.id==="distortion-wave"&&<><span className="dt-plat on">React</span><span className="dt-plat">SwiftUI</span><span className="dt-plat">React Native</span><button className="dt-copy-prompt" onClick={async()=>{const prompt=`Create a React component using distortion-waves. Install: npm install distortion-waves.\n\n${getDistortionUsage(waveValues.type)}\n\nSupported type values: vertical (default) and center.\nOptions: revealed, revealedContent, source, focus, overlay, palette, waveStyle, cornerRadius, scrub, onFinish(revealed), live, resolution, prewarm, reducedMotion, and ref methods play/reverse/reset/prepare.\nLicense: MIT.`;if(await copyText(prompt)){setPromptCopied(true);window.setTimeout(()=>setPromptCopied(false),1400)}}}><Copy size={14}/> {promptCopied?"Copied":"Copy prompt"}</button></>}{active.id==="print-button"&&<button className="dt-copy-prompt" onClick={async()=>{if(await copyText("Install npm install @number-flow/react motion react-use-measure.\n\n"+printUsage)){setPromptCopied(true);window.setTimeout(()=>setPromptCopied(false),1400)}}}><Copy size={14}/> {promptCopied?"Copied":"Copy prompt"}</button>}{active.id==="border-beam"&&<button className="dt-copy-prompt" onClick={async()=>{if(await copyText(borderBeamPrompt)){setPromptCopied(true);window.setTimeout(()=>setPromptCopied(false),1400)}}}><Copy size={14}/> {promptCopied?"Copied":"Copy prompt"}</button>}</div></div>
    {detailTab==="preview"?<><div className="dt-label">Playground</div>
    <section id="playground" className={`detail-playground ${active.id==="distortion-wave"?"dw-playground":""}`} aria-label={`${active.title} playground`}><div className="detail-demo"><Card key={active.id} item={active} waveValues={waveValues} beamValues={beamValues} printValues={printValues} glowValues={glowValues}/></div><aside className={`detail-aside ${active.id==="distortion-wave"||active.id==="border-beam"||active.id==="print-button"||active.id==="glow-prompt"?"wave-aside":""}`}>
     {active.id==="glow-prompt"?<><div className="wave-aside-heading"><h2>Customize</h2></div><GlowControls values={glowValues} onChange={updateGlow}/></>:active.id==="print-button"?<><div className="wave-aside-heading"><h2>Customize</h2></div><PrintButtonControls values={printValues} onChange={updatePrint}/></>:active.id==="distortion-wave"?<><div className="wave-aside-heading"><h2>Customize</h2></div><WaveControls values={waveValues} onChange={updateWave}/></>:active.id==="border-beam"?<><div className="wave-aside-heading"><h2>Customize</h2></div><BorderBeamControls values={beamValues} onChange={updateBeam}/></>:<><div className="aside-top"><span className="aside-symbol"><SlidersHorizontal size={15}/></span><span className="aside-kicker">PLAYGROUND</span><h2>Try it out</h2><p>{active.subtitle}. Interact with the preview to see how it responds.</p></div><div className="aside-divider"/><div className="aside-setting"><span>Component</span><strong>{active.title}</strong></div><div className="aside-setting"><span>Framework</span><strong>React 18+</strong></div><div className="aside-setting"><span>Motion</span><strong>Interactive</strong></div><div className="aside-tip"><span className="tip-mark">✳</span><p>Use the preview to explore this component's interaction.</p></div></>}
    </aside></section>
    <section className="detail-caption"><h2>{active.title}</h2><p>{active.subtitle}</p></section>
    {active.id!=="island-timer"&&<section className="detail-snippet"><h2>Usage</h2>{active.id==="glow-prompt"?<><pre><code>{glowUsage}</code></pre><button className="dt-copy-prompt" onClick={()=>copyText(glowUsage)}><Copy size={14}/> Copy usage</button></>:active.id==="print-button"?<><pre><code>{printUsage}</code></pre><button className="dt-copy-prompt" onClick={()=>copyText(printUsage)}><Copy size={14}/> Copy usage</button></>:active.id==="distortion-wave"?<><pre><code>{getDistortionUsage(waveValues.type)}</code></pre><button className="dt-copy-prompt" onClick={()=>copyText(getDistortionUsage(waveValues.type))}><Copy size={14}/> Copy usage</button></>:<><pre><code>{active.usage||active.code}</code></pre><button className="dt-copy-prompt" onClick={()=>copyText(active.usage||active.code)}><Copy size={14}/> Copy usage</button></>}</section>}</>:active.id==="island-timer"?<TimerSourceSection files={active.files}/>:<section id="install" className="install-section"><div className="install-heading"><div><span className="section-kicker">GET STARTED</span><h2>Install & use</h2></div><span className="framework-tag">COPY-READY SOURCE</span></div><div className="install-grid"><div className="install-card"><span className="install-step">INSTALL</span><code>{active.install||"npm install framer-motion lucide-react"}</code><p>{active.id==="distortion-wave"?"React 18+. One clear WebGL2 canvas over your own markup. Without WebGL2, and under Reduce Motion, the wave is a crossfade.":"Install the dependencies in your React project."}</p></div><div className="install-card"><span className="install-step">USAGE</span>{active.id==="glow-prompt"?<><pre><code>{glowUsage}</code></pre><button className="dt-copy-prompt" onClick={()=>copyText(glowUsage)}><Copy size={14}/> Copy usage</button></>:active.id==="print-button"?<><pre><code>{printUsage}</code></pre><button className="dt-copy-prompt" onClick={()=>copyText(printUsage)}><Copy size={14}/> Copy usage</button></>:active.id==="distortion-wave"?<><pre><code>{getDistortionUsage(waveValues.type)}</code></pre><button className="dt-copy-prompt" onClick={()=>copyText(getDistortionUsage(waveValues.type))}><Copy size={14}/> Copy usage</button></>:active.id==="border-beam"?<><pre><code>{active.code}</code></pre><button className="dt-copy-prompt" onClick={()=>copyText(active.code)}><Copy size={14}/> Copy usage</button></>:<p>Open Code in the playground or copy the complete source below. It includes the component and its styles.</p>}</div></div><section className="detail-snippet"><h2>Options and source</h2>{active.id==="distortion-wave"&&<DistortionWaveGuide/>}<div className="install-options">{(componentOptions[active.id]||[]).map(([name,value])=><div key={name}><code>{name}</code><span>{value}</span></div>)}</div>{active.files?<SourceFiles files={active.files}/>:<><pre><code>{active.code}</code></pre><button className="dt-copy-prompt" onClick={()=>copyText(active.usage||active.code)}><Copy size={14}/> Copy usage</button></>}</section><div className="license-note">{active.id==="print-button"?<a href="https://uibrik.com/components/print-button" target="_blank" rel="noreferrer">Original source: uibrik</a>:"License: MIT · See package and source for individual component terms."}</div></section>}
    <footer className="library-footer"><a href="/components" onClick={e=>go("/components",e)}>← All components</a><span>motif / interactions</span><span>© 2026</span></footer>
   </>}
  </main>
 </div>
}
function App(){return <LibraryApp/>}
createRoot(document.getElementById("root")).render(<App/>);


