import { Matrix } from './Matrix';
import { Formula, MathText } from './Formula';

const words = ['The', 'cat', 'sat', 'on', 'the', 'mat'];

/** A shared position grid, with grouping and reveal semantics owned by each scene. */
export function BlockScene({kind, step}:{kind:string;step:number}) {
  const size=kind==='blocksizes'?[1,2,3][step]:2;
  const active=kind==='blockdecode'&&step===3?2:1;
  return <div className="v2-block-scene">
    <div className="v2-block-row">{Array.from({length:6/size},(_,block)=><div className={`v2-block-group ${kind==='blocks'&&step===0?'ungrouped':''} ${kind==='blockdecode'&&block===active?'is-active':''}`} key={`${size}-${block}`}>
      <div className="v2-block-label">{kind==='blocks'&&step===0?' ':`Block ${block+1}`}</div><div className="v2-block-tokens">{words.slice(block*size,(block+1)*size).map((word,j)=>{
        const index=block*size+j;
        const complete=kind==='blocksizes'||block<active||(kind==='blockdecode'&&step>=2&&block===1);
        const showing=complete||(kind==='blockdecode'&&step===1&&block===active&&j===0);
        return <div key={index} data-shared={`block-token-${index}`} className={`v2-block-token ${complete?'existing':showing?'active':'pending'}`}>{showing?word:'MASK'}</div>;
      })}</div></div>)}</div>
    <p>{kind==='blocksizes'?<><MathText tex={`b=${size}`}/> · {6/size} blocks · {size} position{size===1?'':'s'} per block</>:kind==='blockdecode'?['Completed prefix; active block is masked','Predict positions and commit a subset','Finish the active block','Reuse the prefix; begin the next block'][step]:['Partition the sequence into blocks','Generate the next block using its prefix','Sequential across blocks · diffusion within each block'][step]}</p>
    {kind==='blocksizes'&&<p className="v2-note">Block size changes work and recomputation; speed depends on workload.</p>}
  </div>;
}

export function AttentionScene({step}:{step:number}) {
 return <div className="v2-attention-scene"><div className="v2-attention-matrices">
  {step<2&&<><Matrix sharedId="attn-q" rows={4} cols={3} matrixLabel="Q" dimensionLabel={String.raw`L_q\times d_k`} tone="query"/><span>{step===1?'×':''}</span><Matrix cellSharedPrefix="attn-k-cell" transposed={step===1} rows={step===0?4:3} cols={step===0?3:4} matrixLabel={step===0?'K':String.raw`K^{\mathsf T}`} dimensionLabel={step===0?String.raw`L_k\times d_k`:String.raw`d_k\times L_k`}/>{step===0&&<Matrix rows={4} cols={2} matrixLabel="V" dimensionLabel={String.raw`L_k\times d_v`}/>}</>}
  {step===2&&<><Matrix rows={4} cols={3} matrixLabel="Q" dimensionLabel={String.raw`L_q\times d_k`} tone="query" cellHighlight={[0,1,2]}/><span>×</span><Matrix rows={3} cols={4} matrixLabel={String.raw`K^{\mathsf T}`} dimensionLabel={String.raw`d_k\times L_k`} cellHighlight={[0,4,8]}/><span>=</span><Matrix rows={4} cols={4} matrixLabel="S" dimensionLabel={String.raw`L_q\times L_k`} tone="intermediate" cellHighlight={[0]}/></>}
  {step===3&&<><Matrix rows={4} cols={4} matrixLabel="S" dimensionLabel={String.raw`L_q\times L_k`} tone="intermediate"/><span>→</span><Matrix rows={4} cols={4} matrixLabel="A" dimensionLabel={String.raw`L_q\times L_k`} tone="intermediate" mask="causal"/></>}
  {step===4&&<><Matrix rows={4} cols={4} matrixLabel="A" dimensionLabel={String.raw`L_q\times L_k`} tone="intermediate" mask="causal"/><span>×</span><Matrix rows={4} cols={2} matrixLabel="V" dimensionLabel={String.raw`L_k\times d_v`}/><span>=</span><Matrix rows={4} cols={2} matrixLabel="O" dimensionLabel={String.raw`L_q\times d_v`} tone="intermediate"/></>}
 </div><div className="v2-attention-equation"><MathText tex={String.raw`A=\operatorname{softmax}\!\left(\frac{QK^{\mathsf T}}{\sqrt{d_k}}+M\right),\qquad O=AV`} display/><p>{['Single head · one row per position','Transpose K','One query row × one key column → one score','Add causal mask and normalize each row','Combine attention weights with values'][step]}</p></div></div>;
}

export function BlockCacheScene({step}:{step:number}) {
  return <div className="v2-cache-scene"><div className="v2-cache-heading">{['Completed prefix','Active block','Attend to prefix + active block','Append final block K / V'][step]}</div>
    <div className="v2-cache-columns"><div className="v2-cache-column"><h2>Prefix cache</h2><div className="v2-matrix-pair"><Matrix rows={step===3?4:2} cols={3} matrixLabel={String.raw`K_{\rm prefix}`} dimensionLabel={step===3?String.raw`(L+b)\times d_k`:String.raw`L\times d_k`} tone="cache" cellHighlight={step===3?[6,7,8,9,10,11]:[]} cellSharedIds={step===3?{6:"block-k-0",7:"block-k-1",8:"block-k-2",9:"block-k-3",10:"block-k-4",11:"block-k-5"}:undefined}/><Matrix rows={step===3?4:2} cols={2} matrixLabel={String.raw`V_{\rm prefix}`} dimensionLabel={step===3?String.raw`(L+b)\times d_v`:String.raw`L\times d_v`} tone="cache" cellHighlight={step===3?[4,5,6,7]:[]} cellSharedIds={step===3?{4:"block-v-0",5:"block-v-1",6:"block-v-2",7:"block-v-3"}:undefined}/></div></div>
    <div className="v2-flow-arrow">{step>=2?'+':''}</div><div className="v2-cache-column"><h2>{step===3?'Next active block':'Active block'} {step===1?'· updating':''}</h2><div className="v2-matrix-pair"><Matrix rows={2} cols={3} matrixLabel="Q" dimensionLabel={String.raw`b\times d_k`} tone="query"/><Matrix rows={2} cols={3} matrixLabel="K" dimensionLabel={String.raw`b\times d_k`} cellHighlight={step===1?[0,1,2,3,4,5]:[]} cellSharedPrefix={step===2?"block-k":undefined}/><Matrix rows={2} cols={2} matrixLabel="V" dimensionLabel={String.raw`b\times d_v`} cellHighlight={step===1?[0,1,2,3]:[]} cellSharedPrefix={step===2?"block-v":undefined}/></div></div><div className="v2-flow-arrow">{step>=2?'→':''}</div><div className="v2-attention-label">{step>=2?'Attention':''}</div></div>
    <p className="v2-note">Reuse completed K/V exactly; active K/V may change while denoising.</p></div>;
}

export function CacheScene({step}:{step:number}) {
 const prefill=step<2, appended=step>=3;
 return <div className="v2-cache-scene"><div className="v2-cache-heading">{['Prefix projections','Store K and V for each layer','Project the new token','Append new K/V and attend','Output; cache is ready for reuse'][step]}</div>
   <div className="v2-cache-columns v2-ar-cache"><div className="v2-cache-column"><h2>{prefill?'Prefix Q':'New query q'}</h2><Matrix rows={prefill?4:1} cols={3} matrixLabel={prefill?'Q':'q'} dimensionLabel={prefill?String.raw`L\times d_k`:String.raw`1\times d_k`} tone="query"/></div>
   <div className="v2-cache-column" style={{transform:step===0?'translateX(-70px)':undefined}}><h2>{step===0?'Prefix K / V':'K / V cache'}</h2><div className="v2-matrix-pair"><Matrix rows={appended?5:4} cols={3} matrixLabel="K" dimensionLabel={appended?String.raw`(L+1)\times d_k`:String.raw`L\times d_k`} tone={step===0?'existing':'cache'} cellHighlight={appended?[12,13,14]:[]} cellSharedPrefix={step<2?"prefix-k":undefined} cellSharedIds={appended?{12:"cache-k-0",13:"cache-k-1",14:"cache-k-2"}:undefined}/><Matrix rows={appended?5:4} cols={2} matrixLabel="V" dimensionLabel={appended?String.raw`(L+1)\times d_v`:String.raw`L\times d_v`} tone={step===0?'existing':'cache'} cellHighlight={appended?[8,9]:[]} cellSharedPrefix={step<2?"prefix-v":undefined} cellSharedIds={appended?{8:"cache-v-0",9:"cache-v-1"}:undefined}/></div></div>
   {step===2&&<div className="v2-cache-column"><h2>New token</h2><div className="v2-matrix-pair"><Matrix rows={1} cols={3} matrixLabel="k" dimensionLabel={String.raw`1\times d_k`} tone="query" cellSharedPrefix="cache-k"/><Matrix rows={1} cols={2} matrixLabel="v" dimensionLabel={String.raw`1\times d_v`} tone="query" cellSharedPrefix="cache-v"/></div></div>}
   {step>=3&&<><div className="v2-flow-arrow">→</div><div className="v2-attention-label">Attention{step===4&&<><br/>↓<br/>Output</>}</div></>}</div>
   <p className="v2-note">Cache K/V, not Q; the query reads prefix and current position.</p></div>;
}

export function FlashScene({step}:{step:number}) {
 return <div className="v2-io-scene"><div className="v2-io-column"><h2>Naïve attention</h2><div className="v2-band">HBM <span>Q · K · V</span></div><div className="v2-io-arrow">↓</div><div className="v2-material">Full score matrix <small>materialized in HBM</small></div></div><div className="v2-io-column"><h2>FlashAttention</h2><div className="v2-band">HBM <span>Q · K · V</span></div><div className="v2-io-arrow">{step>=1?'↓ tiles':''}</div><div className="v2-sram">SRAM tiles {step>=1&&<div className="v2-tiles"><i/><i/><i/></div>}{step>=2&&<div className="v2-accum">Online softmax → output accumulator<br/>↓ write output to HBM</div>}</div></div><p className="v2-note">Exact attention up to floating-point differences · no full score matrix in HBM.</p></div>;
}
export function PagedScene({step}:{step:number}) {
 return <div className="v2-paged"><h2>One sequence · logical KV blocks</h2><div className="v2-page-row">{['The cat','sat on','the mat'].map((tokens,i)=><span key={tokens}>block {i}<br/>{tokens}</span>)}</div><div className="v2-page-map"><div><h2>Block table</h2>{['0 → page 3','1 → page 0','2 → page 4'].map((x,i)=><div className={step>=i?'shown':'hidden'} key={x}>{x}</div>)}</div><div className="v2-flow-arrow">→</div><div><h2>Physical HBM pages</h2><div className="v2-page-row physical">{[{page:0,block:1},{page:1,block:null},{page:2,block:null},{page:3,block:0},{page:4,block:2}].map(({page,block})=><span className={block!==null&&step>=block?'mapped':''} key={`${page}-${block!==null&&step>=block}`}>{page} · {block!==null&&step>=block?`block ${block}`:'free'}</span>)}</div></div></div><p className="v2-note">Logical neighbors need not occupy adjacent physical pages.</p></div>;
}
export function WeightsScene({step}:{step:number}) {
 const rows=step===0?1:3;
 return <div className="v2-weights"><div className="v2-matrix-pair"><Matrix rows={rows} cols={3} matrixLabel="X" dimensionLabel={step===0?String.raw`1\times d`:String.raw`m\times d`} tone="query"/><b>×</b><Matrix sharedId="shared-weight" rows={3} cols={4} matrixLabel="W" dimensionLabel={String.raw`d\times h`}/><b>=</b><Matrix rows={rows} cols={4} matrixLabel="O" dimensionLabel={step===0?String.raw`1\times h`:String.raw`m\times h`} tone="intermediate"/></div><p>{step===0?'One position uses the weight matrix':step===1?'Multiple positions share the same weights':'More work per weight can raise arithmetic intensity'}</p><p className="v2-note">Illustrative: hardware, workload and extra attention work matter.</p></div>;
}

export function CandidateScene({step}:{step:number}) {
 const candidates=[['mat',.55],['floor',.30],['chair',.15]] as const;
 return <div className="v2-candidates"><div className="v2-prefix">The cat sat on the <strong>{step>=2?'mat':'…'}</strong></div>{step>=1&&<div className="v2-bars">{candidates.map(([word,value])=><div className="v2-bar-row" key={word}><span>{word}</span><div><i style={{width:`${value*100}%`}}/></div><span>{value.toFixed(2)}</span></div>)}</div>}<p className="v2-note">Toy distribution · sampling need not choose the most probable token.</p></div>;
}
export function MeasurementScene() {
 return <div className="v2-measure"><div><h2>Latency</h2><p>Time to produce a response</p></div><div><h2>Throughput</h2><p>Tokens generated per second</p></div><div><h2>Quality</h2><p>Compare at a stated quality target</p></div><p className="v2-note">Control hardware, model, batch, lengths, precision and sampling.</p></div>;
}
export function TradeoffScene() {
 return <table className="v2-table"><thead><tr><th></th><th>Autoregressive</th><th>Full diffusion</th><th>Block diffusion</th></tr></thead><tbody><tr><th>Unit</th><td>Token</td><td>Sequence</td><td>Block</td></tr><tr><th>Dependency</th><td>Prefix</td><td>Changing context</td><td>Block-causal</td></tr><tr><th>Cache</th><td>Prefix reuse</td><td>May become stale</td><td>Completed blocks</td></tr><tr><th>Trade-off</th><td>Sequential</td><td>Recomputation</td><td>Block size</td></tr></tbody></table>;
}
export function ParadigmScene({step,frames}:{step:number;frames:string[]}) {
 const trajectory=step-words.length;
 const sentence=words.slice(0,Math.min(step+1,words.length)).join(' ');
 return <div className="v2-paradigms"><div><h2>Autoregressive text</h2><p className="v2-paradigm-sentence">{sentence}{step<words.length-1&&<span className="v2-cursor">▍</span>}</p><p className="v2-note">One position after another · toy text</p></div><div><h2>Vision diffusion</h2><div className="v2-frame" data-phase={trajectory<0?'waiting':'diffusion'}>{frames.map((src,i)=><img key={src} src={src} data-visible={i===trajectory} aria-hidden={i!==trajectory} alt={i===trajectory?`VAE preview after ${[0,5,10,15,20,25,30][i]} DDIM steps`:''}/>)}</div><p className="v2-note">{trajectory<0?'Denoising follows the AR example':'SD 1.5 / DDIM · one latent trajectory'}</p></div></div>;
}
export function TimelineScene({step,frames}:{step:number;frames:string[]}) {
 return <div className="v2-timeline"><div><h2>AR · position</h2><div className="v2-timeline-row">{words.map((word,i)=><span className={i<=step?'known':'future'} key={word+i}>{i<=step?word:'—'}</span>)}</div></div><div><h2>Vision diffusion · denoising time</h2><div className="v2-time-images">{[0,3,6].map((index,i)=><div key={index}><img src={frames[index]} alt={`DDIM trajectory step ${[0,15,30][i]}`}/><span>{['noise','intermediate','image'][i]}</span></div>)}</div></div><p className="v2-note">AR advances position; diffusion updates the whole latent over time.</p></div>;
}
export function MemoryScene({step}:{step:number}) {
 return <div className="v2-memory"><div className="v2-memory-level"><h2>HBM</h2><div>Model weights</div><div>KV cache</div></div><div className="v2-flow-arrow">{step>=1?'→':''}</div><div className="v2-memory-level"><h2>On-chip SRAM</h2><div>{step>=1?'Tiles':''}</div></div><div className="v2-flow-arrow">{step>=2?'→':''}</div><div className="v2-memory-level"><h2>Tensor cores</h2><div>{step>=2?'Decode compute':''}</div></div><p className="v2-note">Low-batch decode may be memory-bound · schematic, not measured.</p></div>;
}
export function DependencyScene() {
 return <div className="v2-dependency"><h2>Faster kernels. Same dependency.</h2><p>KV Cache · FlashAttention · PagedAttention</p><div className="v2-timeline-row">{words.map((word,i)=><span key={word+i}>{word}{i<words.length-1?' →':''}</span>)}</div><p className="v2-note">These optimizations coexist; ordinary AR still has token dependencies.</p></div>;
}
export function DiscreteScene() {
 return <div className="v2-discrete"><div><h2>Pixels are continuous.</h2><p>Values vary over a continuous range.</p></div><div><h2>Tokens are discrete.</h2><p>Each token is chosen from a vocabulary.</p></div></div>;
}
export function PrefillScene({step}:{step:number}) {
 const prefill=step===0;
 return <div className="v2-weights"><div className="v2-cache-heading">{prefill?'Prefill · process the prompt together':step===1?'Decode · one new query':'Cache grows with each new token'}</div><div className="v2-matrix-pair"><Matrix sharedId="prefill-query" rows={prefill?4:1} cols={3} matrixLabel="Q" dimensionLabel={prefill?String.raw`L\times d_k`:String.raw`1\times d_k`} tone="query"/><Matrix rows={step===2?5:4} cols={3} matrixLabel="K" dimensionLabel={step===2?String.raw`(L+1)\times d_k`:String.raw`L\times d_k`} tone={prefill?'existing':'cache'} cellHighlight={step===2?[12,13,14]:[]}/><Matrix rows={step===2?5:4} cols={2} matrixLabel="V" dimensionLabel={step===2?String.raw`(L+1)\times d_v`:String.raw`L\times d_v`} tone={prefill?'existing':'cache'} cellHighlight={step===2?[8,9]:[]}/><span className="v2-flow-arrow">→</span><div className="v2-attention-label">Attention<br/>↓<br/>Logits</div></div><p className="v2-note">Prefill produces the first next-token logits; decode handles later tokens.</p></div>;
}
export function TrainingScene({step}:{step:number}) {
 return <div className="v2-training"><h2>Clean target</h2><div className="v2-timeline-row">{words.map((w,i)=><span key={i}>{w}</span>)}</div>{step>=1&&<><div className="v2-flow-arrow">↓ sample mask</div><h2>Model input</h2><div className="v2-timeline-row">{words.map((w,i)=><span className={i===1||i===4?'future':''} key={i}>{i===1||i===4?'MASK':w}</span>)}</div></>}{step>=2&&<><p>Transformer → masked-position logits</p><div className="v2-training-targets"><span>position 2 → cat</span><span>position 5 → the</span><span>→ loss against target</span></div></>}<p className="v2-note">Toy masked example · loss weighting omitted.</p></div>;
}
export function CostScene() {
 return <div className="v2-cost"><MathText tex={String.raw`T\approx T_{\rm init}+\sum_s T_s+T_{\rm overhead}`} display/><div className="v2-cost-row"><h2>More steps</h2><div className="v2-cost-bars">{[0,1,2,3,4,5].map(i=><i key={i}/>)}</div></div><div className="v2-cost-row"><h2>Fewer steps</h2><div className="v2-cost-bars wide">{[0,1,2].map(i=><i key={i}/>)}</div></div><p className="v2-note">Schematic per-step work · no latency comparison.</p></div>;
}
export function InvalidationScene({step}:{step:number}) {
 return <div className="v2-invalidation"><div><h2>{step===0?'Causal prefix':'Bidirectional context'}</h2><div className="dlm-matrix">{Array.from({length:36},(_,i)=>{const row=Math.floor(i/6),col=i%6;return <div className={(step===0?col<=row:true)?'visible':''} data-shared={`mask-cell-${i}`} key={i}/>})}</div></div><div className="v2-flow-arrow">→</div><div><h2>{step<2?'Position update':'Cached K / V may become stale'}</h2><p>{step===0?'Past states do not depend on future positions.':step===1?'A changed position can affect other positions in later layers.':'Recompute or use an explicitly approximate reuse strategy.'}</p>{step===2&&<div className="v2-stale">K / V cache · re-evaluate</div>}</div></div>;
}
export function CorruptionScene({image}:{image:string}) {
 return <div className="v2-corruption"><div><h2>Continuous</h2><p>Image / latent values</p><div className="v2-corruption-flow"><img src={image} alt="Generated dog image from Stable Diffusion 1.5"/><span>→</span><div>Gaussian<br/>corruption</div></div><p className="v2-note">Forward corruption is schematic.</p></div><div><h2>Discrete</h2><p>One possible design: absorbing mask</p><div className="v2-timeline-row"><span>cat</span><span>→</span><span className="future">MASK</span></div><p className="v2-note">Masked diffusion is one discrete design.</p></div></div>;
}
export function TradeoffsScene({step}:{step:number}) {
 return <div className="v2-questions">{['Recomputation','Cache reuse','Quality'].map((item,i)=><div key={item} className={step===i?'current':''} style={{visibility:i<=step?'visible':'hidden'}}><span>0{i+1}</span>{item}</div>)}</div>;
}
export function CodesignScene({step}:{step:number}) {
 return <div className="v2-codesign">{['Generation factorization','Attention dependency','Cache and compute behavior'].map((item,i)=><div key={item} className={step===i?'current':''} style={{visibility:i<=step?'visible':'hidden'}}><span>0{i+1}</span><h2>{item}</h2>{i<2&&<b>↓</b>}</div>)}<p className="v2-note">Generation choices shape what the system can reuse.</p></div>;
}
export function LearningScene({step}:{step:number}) {
 return <div className="v2-learning"><MathText tex={String.raw`x_t=\sqrt{\bar\alpha_t}x_0+\sqrt{1-\bar\alpha_t}\,\epsilon`} display/><div className="v2-learning-row"><span>Clean latent <MathText tex={String.raw`x_0`}/></span><b>+</b><span>Noise <MathText tex={String.raw`\epsilon`}/></span><b>→</b><span>Noisy latent <MathText tex={String.raw`x_t`}/></span></div>{step>=1&&<div className="v2-learning-row"><span><MathText tex={String.raw`x_t,t`}/></span><b>→</b><span>Denoising network</span><b>→</b><span>Predict <MathText tex={String.raw`\epsilon`}/></span></div>}<p className="v2-note">DDPM epsilon prediction · one possible parameterization.</p></div>;
}
export function FactorizationScene({step,block}:{step:number;block:boolean}) {
 return <div className="v2-factorization"><Formula id={block?'S36':'S07'}/><div className="v2-timeline-row">{words.map((word,i)=><span key={i} className={i>(block?Math.min(5,step*2+1):step+1)?'future':''} style={{borderColor:i===(block?step*2:step+1)?'#d97a2b':undefined}}>{i>(block?Math.min(5,step*2+1):step+1)?'—':word}</span>)}</div><p>{block?['Group positions into blocks','Condition on earlier blocks','Model the active block jointly'][step]:['Previous positions form the prefix','Predict the current position','Repeat over sequence positions'][step]}</p><p className="v2-note">{block?'Within-block diffusion does not assume token independence.':'Illustrative tokenization.'}</p></div>;
}
export function OpeningScene({step}:{step:number}) {
 return <div className="v2-opening"><p>Write a simple sentence about a cat.</p><div className="v2-answer">{words.slice(0,step).map((word,i)=><span key={i} className={i===step-1?'dlm-token active':''}>{word} </span>)}<span className="v2-cursor">▍</span></div><p className="v2-note">Illustrative generation and tokenization</p></div>;
}
export function TokenScene({step}:{step:number}) {
 return <div className="v2-token-scene">{step===0?<div className="v2-sentence">The cat sat on the mat.</div>:<div className="v2-timeline-row">{words.map((word,i)=><span data-shared={`token-${i}`} key={i}>{word}{step>=2&&<small>{i+1}</small>}</span>)}</div>}<p className="v2-note">Toy tokenization · boundaries depend on the tokenizer.</p></div>;
}
export function RolloutScene({step}:{step:number}) {
 return <div className="v2-rollout"><div className="v2-timeline-row">{words.map((word,i)=><span className={i<step-1?'known':i===step-1?'current':'future'} key={i}>{i<step?word:'—'}</span>)}</div><div className="v2-rollout-arrow">{step>0&&step<6?'The next prediction depends on the generated prefix →':''}</div><p className="v2-note">Generated positions depend sequentially; prefill can be parallel.</p></div>;
}
export function AppendixScene({id}:{id:string}) {
 if(id==='A01')return <div className="v2-learning"><h2>DDPM: forward noise and reverse prediction</h2><MathText tex={String.raw`q(x_t\mid x_0)=\mathcal N(\sqrt{\bar\alpha_t}x_0,(1-\bar\alpha_t)I)`} display/><p>Sample a time, corrupt the clean input, and train a reverse model.</p><p className="v2-note">The noise-prediction objective is one parameterization.</p></div>;
 if(id==='A02')return <div className="v2-learning"><h2>Absorbing mask: a discrete transition</h2><MathText tex={String.raw`q(x_t\mid x_0)=(1-\alpha_t)\,\delta_{\mathrm{[MASK]}}+\alpha_t\,\delta_{x_0}`} display/><p>Once masked, the absorbing state remains masked in the forward process.</p><p className="v2-note">A schematic single-token transition; objectives and schedules are model-specific.</p></div>;
 if(id==='A05')return <div className="v2-learning"><h2>Confidence selection and approximate reuse</h2><p>Predict masked positions → select confident candidates → commit a subset.</p><p>Approximate cache reuse can reduce recomputation with an accuracy trade-off.</p><p className="v2-note">Do not conflate approximate reuse with exact completed-block caching.</p></div>;
 return <MeasurementScene/>;
}
