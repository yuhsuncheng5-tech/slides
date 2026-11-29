import { MathText } from './Formula';

type Props={rows:number;cols:number;matrixLabel:string;dimensionLabel:string;rowLabels?:string[];colLabels?:string[];cellHighlight?:number[];mask?:'causal'|'none';tone?:'query'|'existing'|'cache'|'intermediate';sharedId?:string;cellSharedPrefix?:string;cellSharedIds?:Record<number,string>;transposed?:boolean};
export function Matrix({rows,cols,matrixLabel,dimensionLabel,rowLabels,colLabels,cellHighlight=[],mask='none',tone='existing',sharedId,cellSharedPrefix,cellSharedIds,transposed=false}:Props){
 return <div data-shared={sharedId} className={`dlm-matrix-object tone-${tone}`} role="img" aria-label={`${matrixLabel}, ${rows} rows by ${cols} columns${mask==='causal'?', causal mask':''}`}>
  <div className="dlm-matrix-name"><MathText tex={matrixLabel}/> <small><MathText tex={dimensionLabel}/></small></div>
  {colLabels&&<div className="dlm-matrix-col-labels" style={{gridTemplateColumns:`repeat(${cols},1fr)`}}>{colLabels.map((label,i)=><span key={i}>{label}</span>)}</div>}
  <div className="dlm-matrix-body"><div className="dlm-matrix-row-labels">{rowLabels?.map((label,i)=><span key={i}>{label}</span>)}</div><div className="dlm-matrix-grid" style={{gridTemplateColumns:`repeat(${cols},1fr)`}}>{Array.from({length:rows*cols},(_,i)=>{const identity=transposed?(i%cols)*rows+Math.floor(i/cols):i;return <i key={identity} data-shared={cellSharedIds?.[i]??(cellSharedPrefix?`${cellSharedPrefix}-${identity}`:undefined)} className={`${cellHighlight.includes(i)?'highlight':''} ${mask==='causal'&&i%cols>Math.floor(i/cols)?'masked':''}`}/>})}</div></div>
 </div>;
}
