import React from 'react';
import {AbsoluteFill,Img,interpolate,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
export const palette={ink:'#203344',paper:'#eadfc5',ochre:'#c89950',red:'#a64e3c',muted:'#bdb8a8'};
export const serif='Georgia, "Times New Roman", serif';
export const sans='Arial, sans-serif';
export const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export function Reveal({children,delay=0}:React.PropsWithChildren<{delay?:number}>){
  const f=useCurrentFrame(),{fps}=useVideoConfig();
  return <div style={{opacity:interpolate(f,[delay*fps,(delay+.7)*fps],[0,1],clamp),transform:`translateY(${interpolate(f,[delay*fps,(delay+.9)*fps],[22,0],clamp)}px)`}}>{children}</div>;
}
export function Camera({src,duration,direction=1,detail=false}: {src:string;duration:number;direction?:number;detail?:boolean}){
  const f=useCurrentFrame(),{fps}=useVideoConfig();const progress=Math.min(1,f/(duration*fps));
  return <AbsoluteFill style={{overflow:'hidden'}}><Img src={staticFile(src)} style={{width:'100%',height:'100%',objectFit:'cover',transformOrigin:detail?'78% 70%':'center',transform:`scale(${(detail?1.35:1.06)+progress*.035}) translateX(${direction*(progress-.5)*18}px)`}}/></AbsoluteFill>;
}
export function Paper({dark=false}:{dark?:boolean}){
  return <AbsoluteFill style={{background:dark?palette.ink:palette.paper}}><svg width="100%" height="100%" style={{opacity:.14,mixBlendMode:dark?'screen':'multiply'}}><filter id="paper-grain"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" seed="11"/></filter><rect width="100%" height="100%" filter="url(#paper-grain)" opacity=".55"/></svg></AbsoluteFill>;
}
export function EditorialTitle({kicker,title,light=true}:{kicker:string;title:string;light?:boolean}){
  return <div style={{position:'absolute',left:112,top:164,width:720,color:light?palette.paper:palette.ink}}><Reveal><div style={{fontFamily:sans,fontSize:24,letterSpacing:6,textTransform:'uppercase',color:light?palette.ochre:palette.red}}>{kicker}</div></Reveal><Reveal delay={.25}><div style={{fontFamily:serif,fontSize:88,lineHeight:1.04,marginTop:30,whiteSpace:'pre-line',textWrap:'balance'}}>{title}</div></Reveal><Reveal delay={.65}><div style={{width:100,height:4,background:palette.red,marginTop:36}}/></Reveal></div>;
}
export function Line({d,delay=0,color=palette.ochre,width=5}:{d:string;delay?:number;color?:string;width?:number}){
 const f=useCurrentFrame(),{fps}=useVideoConfig(); const t=interpolate(f,[delay*fps,(delay+1.3)*fps],[0,1],clamp);
 return <path d={d} fill="none" stroke={color} strokeWidth={width} pathLength={1} strokeDasharray={1} strokeDashoffset={1-t} strokeLinecap="round"/>;
}
export function ParallaxLayer({src,depth,duration}:{src:string;depth:number;duration:number}){
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 return <AbsoluteFill style={{transform:`translateX(${(f/(duration*fps)-.5)*depth}px) scale(1.05)`}}><Img src={staticFile(src)} style={{width:'100%',height:'100%',objectFit:'contain'}}/></AbsoluteFill>;
}
// Exact coordinates belong to supplied, reviewed SVG/GeoJSON paths, never image-model maps.
export function MapRoute({outline,route,label}:{outline:string;route:string;label:string}){
 return <svg viewBox="0 0 1000 700" width="100%" height="100%"><path d={outline} fill={palette.ochre} fillOpacity={.2} stroke={palette.paper} strokeWidth={3}/><Line d={route} color={palette.red}/><text x={60} y={650} fill={palette.paper} fontFamily={sans} fontSize={30}>{label}</text></svg>;
}
export function FormulaReveal({formula,explanation}:{formula:string;explanation:string}){
 return <div style={{color:palette.ink,textAlign:'center',paddingTop:280}}><Reveal><div style={{fontFamily:serif,fontSize:110}}>{formula}</div></Reveal><Reveal delay={1}><div style={{fontFamily:sans,fontSize:36,marginTop:60}}>{explanation}</div></Reveal></div>;
}
