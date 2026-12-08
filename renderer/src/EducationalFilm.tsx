import React from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile,useCurrentFrame,useVideoConfig,interpolate} from 'remotion';
import {Camera,EditorialTitle,Paper,Reveal,Line,clamp,palette,serif,sans} from './primitives';
import type {FilmProps,Scene,Asset} from './types';

function Estates(){
  const f=useCurrentFrame(),{fps}=useVideoConfig();
  // Symbolic burden, not a population or tax-percentage chart.
  const tilt=interpolate(f,[fps,3*fps],[0,12],clamp);
  return <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{position:'absolute',inset:0}}>
    <path d="M1070 825 L1430 825 L1250 460 Z" fill={palette.ochre} opacity={.35}/>
    <g transform={`rotate(${tilt} 1250 460)`}><path d="M930 460 L1580 460" stroke={palette.paper} strokeWidth={12}/>
      {[960,1550].map((x,i)=><g key={x}><path d={`M${x} 460 v170 m-115 0 h230 l-32 58 h-166 Z`} fill={i?palette.red:palette.ochre} stroke={palette.paper} strokeWidth={3}/>{Array.from({length:i?12:3},(_,n)=><circle key={n} cx={x-60+(n%4)*40} cy={600-Math.floor(n/4)*24} r={13} fill={palette.paper} opacity={.85}/>)}</g>)}
    </g>
    <text x={960} y={780} textAnchor="middle" fill={palette.paper} fontFamily={serif} fontSize={42}>Adel &amp; Klerus</text>
    <text x={1550} y={835} textAnchor="middle" fill={palette.paper} fontFamily={serif} fontSize={42}>Dritter Stand</text>
    <text x={1250} y={910} textAnchor="middle" fill={palette.muted} fontFamily={sans} fontSize={23}>Sinnbild für ungleiche Lasten – keine Mengenangaben</text>
  </svg>;
}
function CauseNetwork(){
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 const points=[{x:390,y:330,t:'Ungleiche Lasten'},{x:1510,y:330,t:'Staatsschulden'},{x:390,y:710,t:'Brotkrise'},{x:1510,y:710,t:'Neue Ideen'}];
 return <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{position:'absolute',inset:0}}>
   {points.map((p,i)=><g key={p.t} opacity={interpolate(f,[i*.6*fps,(i*.6+.8)*fps],[0,1],clamp)}><Line d={`M${p.x} ${p.y} Q960 ${p.y} 960 520`} delay={i*.6} width={3}/><circle cx={p.x} cy={p.y} r={10} fill={palette.red}/><text x={p.x} y={p.y-36} textAnchor="middle" fill={palette.paper} fontFamily={serif} fontSize={43}>{p.t}</text></g>)}
   <circle cx={960} cy={520} r={124} fill={palette.ink} stroke={palette.ochre} strokeWidth={2}/><text x={960} y={514} textAnchor="middle" fill={palette.paper} fontFamily={serif} fontSize={50}>1789</text><text x={960} y={560} textAnchor="middle" fill={palette.ochre} fontFamily={sans} fontSize={23}>POLITISCHE KRISE</text>
   <text x={960} y={925} textAnchor="middle" fill={palette.muted} fontFamily={sans} fontSize={31}>Erst ihr Zusammenspiel erklärt den Umbruch.</text>
 </svg>;
}
function Dates(){
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 const events=[{x:340,date:'5. Mai 1789',label:'Generalstände'},{x:980,date:'17. Juni 1789',label:'Nationalversammlung'}];
 return <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{position:'absolute',inset:0}}><Line d="M280 700 H1630" delay={.3}/>{events.map((e,i)=><g key={e.date} opacity={interpolate(f,[(i*2+.6)*fps,(i*2+1.3)*fps],[0,1],clamp)}><circle cx={e.x} cy={700} r={12} fill={palette.red}/><text x={e.x} y={640} fill={palette.ochre} fontFamily={sans} fontSize={29}>{e.date}</text><text x={e.x} y={770} fill={palette.paper} fontFamily={serif} fontSize={40}>{e.label}</text></g>)}<text x={280} y={850} fill={palette.muted} fontFamily={sans} fontSize={23}>Ereignisfolge; Abstände nicht maßstabsgetreu</text></svg>;
}
function Shot({scene,assets}:{scene:Scene;assets:Asset[]}){
 const asset=assets.find(a=>a.id===scene.assetIds[0]);
 const image=asset?.kind==='image'?asset.path.replace(/^public\//,''):null;
 const graphic=['estates','causes','dates'].includes(scene.component);
 return <AbsoluteFill style={{color:palette.paper}}>
   <Paper dark/>
   {image&&<><Camera src={image} duration={scene.end-scene.start} direction={scene.id==='s04'?-1:1} detail={scene.id==='s04'}/><AbsoluteFill style={{background:'linear-gradient(90deg,rgba(18,33,45,.93) 0%,rgba(18,33,45,.6) 35%,rgba(18,33,45,.02) 70%)'}}/></>}
   {scene.component==='estates'&&<Estates/>}
   {scene.component==='causes'&&<CauseNetwork/>}
   {scene.component==='dates'&&<Dates/>}
   {scene.component!=='causes'&&<EditorialTitle kicker={scene.kicker} title={scene.title}/>}
   {scene.component==='causes'&&<div style={{position:'absolute',left:112,top:90,fontFamily:sans,fontSize:23,letterSpacing:5,color:palette.ochre}}>DIE URSACHEN WIRKEN ZUSAMMEN</div>}
   {graphic&&<div style={{position:'absolute',right:88,top:65,fontSize:22,fontFamily:sans,color:palette.muted}}>erklärbär · Geschichte</div>}
   {!graphic&&<div style={{position:'absolute',right:88,bottom:70,fontSize:22,fontFamily:sans,color:palette.paper,opacity:.8}}>Illustrative Rekonstruktion · KI-generiert</div>}
   <div style={{position:'absolute',left:112,bottom:64,fontSize:21,fontFamily:sans,color:palette.muted}}>Quellen: {scene.claimIds.includes('c03')||scene.claimIds.includes('c04')?'DHM · Herder Staatslexikon':scene.claimIds.includes('c01')?'bpb · Château de Versailles':'DHM · Château de Versailles'}</div>
 </AbsoluteFill>;
}
function VisualScene({scene,assets,first}:{scene:Scene;assets:Asset[];first:boolean}){
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 return <AbsoluteFill style={{opacity:first?1:interpolate(f,[0,.33*fps],[0,1],clamp)}}><Shot scene={scene} assets={assets}/></AbsoluteFill>;
}
function Credits(){
 return <AbsoluteFill style={{background:palette.ink,color:palette.paper,justifyContent:'center',alignItems:'center',textAlign:'center',fontFamily:sans}}><div style={{fontFamily:serif,fontSize:64,marginBottom:46}}>erklärbär</div><div style={{fontSize:30,lineHeight:1.8}}>Illustrationen und Sprecherstimme: KI-generiert<br/>Musik: „Long note One“ · Kevin MacLeod<br/>incompetech.com · CC BY 4.0<br/>creativecommons.org/licenses/by/4.0/<br/>Musik gekürzt, ausgeblendet und unter Sprache abgesenkt.</div><div style={{fontSize:24,color:palette.muted,marginTop:40}}>Quellen: DHM · bpb · Château de Versailles · Herder Staatslexikon</div></AbsoluteFill>;
}
export const EducationalFilm:React.FC<FilmProps>=({timeline,assets})=>{
 const {fps}=useVideoConfig();
 if(!timeline.scenes.length)return <AbsoluteFill style={{background:palette.ink,color:palette.paper,fontFamily:sans,justifyContent:'center',alignItems:'center',fontSize:42}}>erklärbär · Produktionsdaten laden – kein fertiges Video</AbsoluteFill>;
 return <AbsoluteFill style={{background:palette.ink}}>
  {timeline.scenes.map((s,i)=>{
    const from=Math.round(s.start*fps),end=Math.round(s.end*fps);
    return <Sequence key={s.id} from={from} durationInFrames={Math.min(end+Math.round(.33*fps),Math.ceil(timeline.duration*fps))-from} name={s.id+' · '+s.kicker}><VisualScene scene={s} assets={assets} first={i===0}/></Sequence>;
  })}
  {!!timeline.endCardSeconds&&<Sequence from={Math.round((timeline.duration-timeline.endCardSeconds)*fps)} durationInFrames={Math.round(timeline.endCardSeconds*fps)} name="Quellen und Credits"><Credits/></Sequence>}
  <Audio src={staticFile('assets/mix.wav')}/>
 </AbsoluteFill>;
};

