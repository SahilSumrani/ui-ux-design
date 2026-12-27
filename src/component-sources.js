import timerPrompt from "./timer-code/prompt.txt?raw";
const portable = import.meta.glob("./portable/*.{jsx,css}", {query:"?raw", import:"default", eager:true});
import daylight from "./sources/toggle-daylight.html?raw";
import badge from "./distortion-wave-badge.jsx?raw";
import beam from "./border-beam-preview.jsx?raw";
import beamCss from "./border-beam-preview.css?raw";

const images = `const images = [
  { id: "mountain", label: "Mountain", src: "/reference-assets/card-mountain-CpUb5EuW.jpg" },
  { id: "bloom", label: "Bloom", src: "/reference-assets/card-bloom-C3N1ySLe.jpg" },
  { id: "wings", label: "Wings", src: "/reference-assets/card-wings-BrBI1JWl.jpg" },
  { id: "petal", label: "Petal", src: "/reference-assets/card-petal-BrdiR_-l.jpg" }
];`;
const shared={
  glass:["GlassDissolveCard","<GlassDissolveCard />"],
  swap:["CardSwap","<CardSwap cards={images} autoplay={3200} />",true],
  folders:["ImageFolders","<ImageFolders images={images} />",true],
  tilt:["TiltCard",'<TiltCard src={images[2].src} label="Wings" />',true],
  magnetic:["MagneticButton","<MagneticButton>Get started</MagneticButton>"],
  dock:["Dock","<Dock items={images} />",true],
  segmented:["SegmentedControl","<SegmentedControl />"],
  spread:["CircularSpread","<CircularSpread images={images} />",true],
  accordion:["ImageAccordion","<ImageAccordion images={images} />",true],
  lens:["ImageLens",'<ImageLens src={images[2].src} label="Wings" />',true],
  trail:["ImageTrail","<ImageTrail images={images} />",true]
};
export function attachSources(items){
  for(const item of items){
    const spec=shared[item.id];
    if(spec){
      const [name,jsx,usesImages]=spec;
      const code=portable[`./portable/${item.id}.jsx`],css=portable[`./portable/${item.id}.css`];
      item.files=[{filename:`${item.id}.jsx`,language:"JSX",code},{filename:`${item.id}.css`,language:"CSS",code:css}];
      item.code=code;item.install="npm install framer-motion lucide-react";
      item.usage=`import { ${name} } from "./${item.id}";
import "./${item.id}.css";

${usesImages?images+"\n\n":""}export default function Example() {
  return <div className="motif-preview stage-preview ${item.id}">${jsx}</div>;
}`;
    }else if(item.id==="daylight"){
      item.files=[{filename:"toggle-daylight.html",language:"HTML",code:daylight}];
      item.install="No dependencies required";
      item.usage="Open toggle-daylight.html in your browser.";
    }else if(item.id==="distortion-wave"){
      item.files=[...item.files,{filename:"distortion-wave-badge.jsx",language:"JSX",code:badge}];
      item.install="npm install distortion-waves lucide-react";
      item.usage='import { DistortionWaveDemo } from "./distortion-wave";\n\n<DistortionWaveDemo type="center" />';
    }else if(item.id==="border-beam"){
      item.files=[{filename:"border-beam-preview.jsx",language:"JSX",code:beam},{filename:"border-beam-preview.css",language:"CSS",code:beamCss}];
      item.install="npm install border-beam";
      item.usage='import { BorderBeamPreview } from "./border-beam-preview";\n\n<BorderBeamPreview values={{ size: "md", colorVariant: "colorful", strength: 0.7 }} />';
    }else{
      item.install=item.id==="island-timer"||item.id==="slide-confirm"||item.id==="upload"?"npm install framer-motion lucide-react":item.id==="glow-prompt"?"npm install lucide-react":"npm install @number-flow/react motion react-use-measure";
      if(item.id==="island-timer"){item.install="No dependencies required";item.usage="Place timer.html, timer.css and timer.js in the same folder, then open timer.html.";}
      if(item.id==="slide-confirm")item.usage='import { SlideConfirm } from "./slide-confirm";\n\n<SlideConfirm corner={28} speed={50} width={280} theme="dark" />';
      if(item.id==="upload")item.usage='import { Upload } from "./upload";\n\n<Upload speed={50} bounce={40} corner={20} fill="dark" />';
    }
  }
}
export function makePrompt(item){
  if(item.id==="island-timer")return timerPrompt;
  const files=item.files||[{filename:item.filename||item.id+".jsx",code:item.code}];
  return `Add the ${item.title} component to my React project. Preserve its behavior, styling and reduced-motion support. Place the following files together and use the example below.\n\nInstall\n${item.install||"npm install framer-motion lucide-react"}\n\nUsage\n${item.usage||"Use the exported component from the source files below."}\n\n`+files.map(file=>`File: ${file.filename}\n\n${file.code}`).join("\n\n");
}
