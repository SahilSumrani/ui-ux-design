import React, {useEffect, useRef} from "react";

const vertex = `#version 300 es
in vec2 position;
void main(){gl_Position=vec4(position,0.,1.);}
`;
const fragment = `#version 300 es
precision highp float;
out vec4 outputColor;
uniform vec2 resolution;
uniform float pixelRatio, clockTime, drop, wind, drapeLength, folds, panelWidth;
uniform float cellSize, strength, clearCenter, corner, topFade, bottomFade;
uniform vec3 clothColor, accentColor;
uniform float hems[12];
uniform int hemCount;
float bayer(vec2 p){
  return mod(2.*p.x+3.*p.y,4.);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y)/pixelRatio;
  vec2 size=resolution/pixelRatio;
  float cell=max(2.,cellSize);
  vec2 grid=floor(px/cell);
  vec2 point=(grid+.5)*cell;
  vec2 uv=point/size;
  float x=point.x, y=point.y;
  float panel=x/max(30.,panelWidth);
  float sway=sin(clockTime*.72+panel*1.3+y/size.y*2.5)*wind*.065*y/size.y;
  float phase=panel*max(.15,folds)*3.2+sway;
  float ridge=pow(.5+.5*cos(phase*6.2831853),2.);
  float panelFold=.5+.5*cos((panel+sway*.2)*6.2831853);
  float edge=abs(uv.x-.5)*2.;
  float hem=mix(.23+.70*pow(edge,1.55), .95*pow(uv.x,2.4)+.08,corner);
  if(hemCount>0){
    float at=clamp(uv.x,0.,.9999)*float(max(1,hemCount-1));
    int i=int(floor(at));
    hem=mix(hems[i],hems[min(i+1,hemCount-1)],fract(at));
  }
  hem=clamp(hem*drapeLength/1.4+.055*panelFold,0.,1.15)*drop;
  float cloth=1.-smoothstep(hem-.045,hem+.035,uv.y);
  float oval=length((uv-vec2(.5,.49))*vec2(2.8,1.6));
  float clear=mix(1.,smoothstep(.38,.92,oval),clearCenter);
  float fadeTop=topFade>0.?smoothstep(0.,topFade,point.y):1.;
  float fadeBottom=1.-bottomFade*uv.y;
  float ink=cloth*clear*(.19+.53*ridge+.20*panelFold)*strength/1.6;
  ink*=fadeTop*fadeBottom;
  float threshold=(4.*bayer(mod(grid,2.))+bayer(mod(floor(grid/2.),2.))+.5)/16.;
  float painted=step(threshold,clamp(ink,0.,1.));
  vec2 local=mod(px,cell);
  float square=step(cell*.25,local.x)*step(cell*.25,local.y);
  vec3 color=mix(clothColor,accentColor,ridge*.75);
  float alpha=painted*square*(.32+.32*ridge);
  outputColor=vec4(color*alpha,alpha);
}
`;

function readColor(canvas, value){
  canvas.style.color=value;
  const color=getComputedStyle(canvas).color;
  const sample=document.createElement("canvas");
  sample.width=sample.height=1;
  const ctx=sample.getContext("2d");
  ctx.fillStyle=color;ctx.fillRect(0,0,1,1);
  return Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3).map(v=>v/255);
}

export function Curtains({
  shape="parted",hem,color="#7c3aed",accentColor="#f472b6",speed=1.5,wind=2,
  drapeLength=1.4,folds=1,panelWidth=170,cellSize=4,strength=1.6,
  dropDuration=1.6,clearCenter=shape==="parted",bottomFade=0,topFade=0,fps=60,
  style,className,...canvasProps
}){
  const canvasRef=useRef(null);
  const settings=useRef(null);
  settings.current={shape,hem,color,accentColor,speed,wind,drapeLength,folds,panelWidth,cellSize,strength,dropDuration,clearCenter,bottomFade,topFade,fps};
  useEffect(()=>{
    const canvas=canvasRef.current;
    const gl=canvas.getContext("webgl2",{alpha:true,antialias:false,premultipliedAlpha:true});
    if(!gl)return;
    const shader=(type,source)=>{
      const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(s));gl.deleteShader(s);return null}
      return s;
    };
    const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment);
    if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return}
    const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(program));gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);return}
    gl.useProgram(program);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,"position");
    gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    const names=["resolution","pixelRatio","clockTime","drop","wind","drapeLength","folds","panelWidth","cellSize","strength","clearCenter","corner","topFade","bottomFade","clothColor","accentColor","hems[0]","hemCount"];
    const uniforms=Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(program,name)]));
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0,last=0,elapsed=0,visible=true,previousDraw=0,previousColors="",colors;
    const draw=now=>{
      frame=0;
      const s=settings.current;
      if(!visible||document.hidden){last=0;return}
      if(last&&!reduced.matches)elapsed+=Math.min(50,now-last)/1000;
      last=now;
      if(!previousDraw||now-previousDraw>=1000/Math.max(1,Math.min(60,s.fps))||reduced.matches){
        previousDraw=now;
        const ratio=Math.min(devicePixelRatio||1,2);
        const w=Math.max(1,Math.round(canvas.clientWidth*ratio)),h=Math.max(1,Math.round(canvas.clientHeight*ratio));
        if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
        gl.viewport(0,0,w,h);gl.uniform2f(uniforms.resolution,w,h);gl.uniform1f(uniforms.pixelRatio,ratio);
        gl.uniform1f(uniforms.clockTime,reduced.matches?0:elapsed*s.speed);
        const progress=s.dropDuration<=0||reduced.matches?1:Math.min(1,elapsed/s.dropDuration);
        gl.uniform1f(uniforms.drop,1-Math.pow(1-progress,3));
        for(const key of ["wind","drapeLength","folds","panelWidth","cellSize","strength","topFade","bottomFade"])gl.uniform1f(uniforms[key],s[key]);
        gl.uniform1f(uniforms.clearCenter,s.clearCenter?1:0);gl.uniform1f(uniforms.corner,s.shape==="corner"?1:0);
        const hs=Array.isArray(s.hem)?s.hem.slice(0,12):[];
        gl.uniform1i(uniforms.hemCount,hs.length);
        if(hs.length)gl.uniform1fv(uniforms["hems[0]"],new Float32Array(hs.map(v=>Math.max(0,Math.min(1,v)))));
        const colorKey=s.color+"|"+s.accentColor+"|"+getComputedStyle(canvas).color;
        if(colorKey!==previousColors||!colors){previousColors=colorKey;colors=[readColor(canvas,s.color),readColor(canvas,s.accentColor)]}
        gl.uniform3fv(uniforms.clothColor,colors[0]);gl.uniform3fv(uniforms.accentColor,colors[1]);
        gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,6);
      }
      if(!reduced.matches)frame=requestAnimationFrame(draw);
    };
    const resume=()=>{if(frame)cancelAnimationFrame(frame);last=0;previousDraw=0;if(visible&&!document.hidden)frame=requestAnimationFrame(draw)};
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()});
    observer.observe(canvas);
    const resize=new ResizeObserver(resume);resize.observe(canvas);
    document.addEventListener("visibilitychange",resume);reduced.addEventListener("change",resume);
    resume();
    return ()=>{cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();document.removeEventListener("visibilitychange",resume);reduced.removeEventListener("change",resume);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs)};
  },[]);
  return <canvas {...canvasProps} ref={canvasRef} className={className} aria-hidden="true"
    style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none",...style}}/>;
}
