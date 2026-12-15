import React, {useEffect, useRef} from "react";

const vertex = `attribute vec2 p;
void main(){gl_Position=vec4(p,0.,1.);}`;
const fragment = `precision highp float;
uniform vec2 resolution;
uniform float time;
void main(){
  vec2 uv=gl_FragCoord.xy/resolution;
  vec2 px=gl_FragCoord.xy;
  float cell=4.;
  vec2 grid=floor(px/cell);
  vec2 q=(grid+.5)*cell/resolution;
  float noise=fract(sin(dot(grid,vec2(127.1,311.7)))*43758.5453);
  float dotMask=step(1.,mod(px.x,cell))*step(1.,mod(px.y,cell));
  float wave=.12+.06*sin(q.x*9.+time*.55)+.035*sin(q.x*19.-time*.4);
  float d=(q.y-wave)/.18;
  float rise=exp(-d*d);
  float spark=step(.985,noise)*exp(-q.y*4.);
  float a=rise*.65+spark*.6;
  vec3 col=mix(vec3(.22,.35,.94),vec3(.65,.35,.91),.5+.5*sin(q.x*7.+time*.3));
  a=clamp(a*dotMask,0.,.9);
  gl_FragColor=vec4(col*a,a);
}`;

export function AmbientBackground({variant="afterglow"}){
  const ref=useRef(null);
  useEffect(()=>{
    const canvas=ref.current;
    const options={alpha:true,premultipliedAlpha:true,antialias:false};
    const gl2=canvas.getContext("webgl2",options);
    const gl=gl2||canvas.getContext("webgl",options);
    if(!gl)return;
    const compile=(type,source)=>{
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null}
      return shader;
    };
    const vertexSource=gl2?"#version 300 es\n"+vertex.replace("attribute","in"):vertex;
    const fragmentSource=gl2?"#version 300 es\n"+fragment
      .replace("precision highp float;","precision highp float;\nout vec4 fragColor;")
      .replace("gl_FragColor","fragColor"):fragment;
    const vs=compile(gl.VERTEX_SHADER,vertexSource),fs=compile(gl.FRAGMENT_SHADER,fragmentSource);
    if(!vs||!fs)return;
    const program=gl.createProgram();
    gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
    gl.useProgram(program);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const p=gl.getAttribLocation(program,"p");
    gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
    const res=gl.getUniformLocation(program,"resolution"),t=gl.getUniformLocation(program,"time");
    let frame=0,visible=true,elapsed=0,last=0;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    const draw=now=>{
      frame=0;
      const w=Math.max(1,Math.round(canvas.clientWidth)),h=Math.max(1,Math.round(canvas.clientHeight));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      gl.viewport(0,0,w,h);gl.uniform2f(res,w,h);
      if(last&&visible&&!document.hidden&&!reduced.matches)elapsed+=Math.min(now-last,50)/1000;
      last=now;
      gl.uniform1f(t,reduced.matches?0:elapsed*1.5);
      gl.drawArrays(gl.TRIANGLES,0,6);
      if(visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(draw);
    };
    const refresh=()=>{if(frame)cancelAnimationFrame(frame);last=0;frame=requestAnimationFrame(draw)};
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)refresh();else if(frame){cancelAnimationFrame(frame);frame=0;last=0}});
    observer.observe(canvas);
    const resize=new ResizeObserver(refresh);resize.observe(canvas);
    document.addEventListener("visibilitychange",refresh);reduced.addEventListener("change",refresh);
    refresh();
    return ()=>{cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();document.removeEventListener("visibilitychange",refresh);reduced.removeEventListener("change",refresh);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs)};
  },[variant]);
  return <canvas ref={ref} aria-hidden="true" className={`hm-ambient hm-ambient--${variant}`}/>;
}
