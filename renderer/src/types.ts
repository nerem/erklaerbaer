export type Cue={start:number;end:number;text:string};
export type Scene={id:string;start:number;end:number;component:string;title:string;kicker:string;assetIds:string[];claimIds:string[];props?:Record<string,unknown>};
export type Timeline={version:number;fps:number;width:number;height:number;duration:number;endCardSeconds?:number;scenes:Scene[];captions:Cue[]};
export type Asset={id:string;path:string;kind:string};
export type FilmProps={timeline:Timeline;assets:Asset[]};
