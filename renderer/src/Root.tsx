import React from 'react';
import {Composition} from 'remotion';
import {EducationalFilm} from './EducationalFilm';
import type {FilmProps} from './types';

// Studio receives actual production props via --props=videos/NAME/production/render-props.json.
// The empty studio composition is intentionally labelled; it is never a final video.
const defaults:FilmProps={timeline:{version:1,width:1920,height:1080,fps:30,duration:1,scenes:[],captions:[]},assets:[]};
export const Root:React.FC=()=> <Composition id="EducationalFilm" component={EducationalFilm} width={1920} height={1080} fps={30} durationInFrames={30} defaultProps={defaults} calculateMetadata={({props})=>({width:props.timeline.width,height:props.timeline.height,fps:props.timeline.fps,durationInFrames:Math.ceil(props.timeline.duration*props.timeline.fps)})}/>;
