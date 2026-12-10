// Production projects are authored at their native canvas size. The compact
// export scales that canvas down without changing scene or audio timing.
export function renderSettings({preview=false,fullHd=false,width=1920,height=1080}={}){
 if(preview&&fullHd)throw Error('--full-hd ist nicht mit --preview kombinierbar.');
 // Other canvas sizes can be deliberate user choices; do not silently shrink them.
 return {scale:preview?2/3:fullHd?1:width===1920&&height===1080?0.75:1,crf:preview?28:26,audioBitrate:'160k',x264Preset:'fast'};
}
