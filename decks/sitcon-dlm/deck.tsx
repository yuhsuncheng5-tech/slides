import { useEffect, useState, type ReactNode } from 'react';
import { defineDeck, type SlideRenderProps } from '../../src/presentation';
import type { TransitionDefinition } from '../../src/presentation';
import './styles.css';
import notesUrl from './SPEAKER_NOTES.md?url';
import { published, references } from './references';
import { Formula, MathText } from './Formula';
import { Matrix as TensorMatrix } from './Matrix';
import { AttentionScene, BlockScene, BlockCacheScene, CacheScene, FlashScene, PagedScene, WeightsScene, CandidateScene, MeasurementScene, TradeoffScene, ParadigmScene, TimelineScene, MemoryScene, DependencyScene, DiscreteScene, PrefillScene, TrainingScene, CostScene, InvalidationScene, CorruptionScene, TradeoffsScene, CodesignScene, LearningScene, FactorizationScene, OpeningScene, TokenScene, RolloutScene, AppendixScene } from './scenes';

type Page = { id: string; title: string; kind: string; steps?: number; note?: string; source?: string };
const pages: Page[] = [
  {id:'S01',title:'Parallelizing the Unparallelizable: Systems for Diffusion LMs',kind:'cover'},
  {id:'S02',title:'How does an LLM generate text?',kind:'ar',steps:7,note:'Illustrative tokenization'},
  {id:'S03',title:'Does it have to be sequential?',kind:'question'},
  {id:'agenda',title:'The path ahead',kind:'agenda',steps:4},
  {id:'S04',title:'Two ways to generate',kind:'paradigms',steps:13},
  {id:'S05',title:'Text is a sequence of tokens',kind:'tokens',steps:3,note:'Illustrative tokenization'},
  {id:'S06',title:'Predict the next token',kind:'candidates',steps:3},
  {id:'S07',title:'Autoregressive factorization',kind:'formula',steps:3,note:'formula'},
  {id:'S08',title:'The sequential dependency',kind:'ar',steps:7},
  {id:'S09',title:'Diffusion: from noise to image',kind:'diffusion',steps:7,source:'R2'},
  {id:'S10',title:'Learning to denoise',kind:'formula',steps:2,note:'formula',source:'R2'},
  {id:'S11',title:'Position vs. denoising step',kind:'paradigms',steps:4},
  {id:'S12',title:'How does the system actually run?',kind:'section',note:'Model → GPU → Tokens'},
  {id:'S13',title:'Attention: Q, K, V',kind:'attention',steps:5,source:'R1'},
  {id:'S14',title:'Causal attention',kind:'causal',steps:6,source:'R1'},
  {id:'S15',title:'Prefill vs. Decode',kind:'prefill',steps:3,source:'R1'},
  {id:'S16',title:'KV Cache: stop recomputing the past',kind:'cache',steps:5,source:'R1'},
  {id:'S17',title:'Where does the time go?',kind:'memory',steps:3,source:'R9'},
  {id:'S18',title:'FlashAttention',kind:'flash',steps:3,source:'R3'},
  {id:'S19',title:'PagedAttention',kind:'paged',steps:3,source:'R4'},
  {id:'S20',title:'The roofline',kind:'roof',steps:3,source:'R12, R9'},
  {id:'S21',title:'Faster kernels. Same dependency.',kind:'chain'},
  {id:'S22',title:'Can we combine them?',kind:'question'},
  {id:'S23',title:'More tokens per forward pass?',kind:'weights',steps:3,source:'R9'},
  {id:'S24',title:'A chance to move right',kind:'roofshift',steps:2,source:'R12, R9'},
  {id:'S25',title:'But text is discrete.',kind:'discrete'},
  {id:'S26',title:'From pixels to tokens',kind:'discrete',source:'R5'},
  {id:'S27',title:'Forward corruption',kind:'maskforward',steps:4,source:'R5, R6'},
  {id:'S28',title:'Train to recover masked tokens',kind:'training',steps:3,source:'R6, R7'},
  {id:'S29',title:'Reverse denoising',kind:'maskreverse',steps:5,source:'R6, R7'},
  {id:'S30',title:'AR vs. Masked diffusion',kind:'compare',steps:7,source:'R6'},
  {id:'S31',title:'Why fewer steps may not be faster',kind:'formula',note:'formula',source:'R9'},
  {id:'S32',title:'What happens to KV Cache?',kind:'bidirectional',steps:3,source:'R6, R9'},
  {id:'S33',title:'Parallelism has a price',kind:'tradeoffs',steps:3,note:'Recomputation   ·   Cache   ·   Quality'},
  {id:'S34',title:'What if the unit is a block?',kind:'blocks',steps:3,source:'R8'},
  {id:'S35',title:'Three generation paradigms',kind:'three',steps:4,source:'R8'},
  {id:'S36',title:'Blockwise factorization',kind:'formula',steps:3,note:'formula',source:'R8'},
  {id:'S37',title:'Block-causal attention',kind:'blockmask',steps:3,source:'R8'},
  {id:'S38',title:'Decode inside the active block',kind:'blockdecode',steps:4,source:'R8'},
  {id:'S39',title:'Bring KV Cache back',kind:'blockcache',steps:4,source:'R8'},
  {id:'S40',title:'Block size is a design choice',kind:'blocksizes',steps:3,source:'R8'},
  {id:'S41',title:'Model–system co-design',kind:'codesign',steps:3},
  {id:'S42',title:'How should we measure performance?',kind:'performance',source:'R9'},
  {id:'S43',title:'Three ways, different trade-offs',kind:'tradeofftable',source:'R8, R9'},
  {id:'S44',title:'Parallelism is not speed.',kind:'conclusion',steps:2,note:'Steps × Cost per step + overhead'},
  {id:'S45',title:'Design the model with the system.',kind:'conclusion',steps:2,note:'Generation → Dependency → Hardware'},
  {id:'appendix-title',title:'Appendix',kind:'section'},
  {id:'A01',title:'Gaussian Diffusion',kind:'formula',note:'Noise schedule · reverse process',source:'R2'},
  {id:'A02',title:'Discrete Diffusion',kind:'formula',note:'Categorical transitions · absorbing mask',source:'R5, R6'},
  {id:'A03',title:'Continuous DLM & Flow Matching',kind:'formula',note:'Embedding space · velocity field',source:'R11'},
  {id:'A04',title:'Efficient AR',kind:'formula',note:'FlashAttention · PagedAttention · speculative decoding',source:'R3, R4'},
  {id:'A05',title:'Fast-dLLM & parallel decoding',kind:'formula',note:'Approximate cache reuse · confidence selection',source:'R10'},
  {id:'A06',title:'Profiling & experiments',kind:'performance',source:'R9'},
  {id:'A07',title:'DDPM schedule',kind:'appendix',note:'Choose t → corrupt x₀ → predict noise',source:'R2'},
  {id:'A08',title:'Categorical transition',kind:'appendix',note:'A transition matrix defines discrete corruption',source:'R5'},
  {id:'A09',title:'Absorbing mask',kind:'maskforward',steps:4,source:'R6'},
  {id:'A10',title:'Model-specific objective',kind:'appendix',note:'Time weighting and loss depend on the model',source:'R6'},
  {id:'A11',title:'Flow matching',kind:'appendix',note:'Learn a velocity field along a probability path',source:'R11'},
  {id:'A12',title:'Speculative decoding',kind:'appendix',note:'Draft → verify · AR also admits parallel work'},
  {id:'A13',title:'Confidence-based selection',kind:'confidence',steps:4,source:'R10'},
  {id:'A14',title:'Approximate cache reuse',kind:'appendix',note:'Reuse may trade accuracy for less recomputation',source:'R10'},
  {id:'A15',title:'Reproducible comparison',kind:'appendix',note:'Model · hardware · precision · lengths · sampling · quality',source:'R9'},
  {id:'refs',title:'References',kind:'references',steps:6},
  {id:'S46',title:'Thank you.',kind:'closing',note:'Questions & Discussion'},
];
const tokens=['The','cat','sat','on','the','mat'];
const diffusionFrames = import.meta.glob('./assets/diffusion/step-*.png',{eager:true,query:'?url',import:'default'}) as Record<string,string>;
function FrameGate({children}:{children:ReactNode}) {
 const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
 useEffect(()=>{let active=true;const urls=[0,5,10,15,20,25,30].map(step=>diffusionFrames[`./assets/diffusion/step-${String(step).padStart(2,'0')}.png`]);
  if(urls.some(url=>!url)){setStatus('error');return;}
  Promise.all(urls.map(src=>{const image=new Image();image.src=src;return image.decode();})).then(()=>{if(active)setStatus('ready');},()=>{if(active)setStatus('error');});
  return()=>{active=false;};
 },[]);
 return status==='ready'?children:<div className="dlm-pending-trajectory" role="status">{status==='loading'?'Loading diffusion trajectory…':'Diffusion frames could not be loaded.'}</div>;
}
function Fluid({closing=false}:{closing?:boolean}) { return <svg className={'dlm-fluid '+(closing?'closing':'')} viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id={closing?'fluid-close':'fluid-open'}><stop stopColor="#28143F"/><stop offset=".4" stopColor="#671372"/><stop offset=".7" stopColor="#C81D77"/><stop offset=".91" stopColor="#F37021"/><stop offset="1" stopColor="#FF8C42"/></linearGradient></defs><path fill={`url(#${closing?'fluid-close':'fluid-open'})`} d="M0 0 H760 C960 0 890 332 1120 260 S1420 76 1600 244 V724 C1416 476 1328 756 1140 776 S884 596 712 736 S288 684 0 780Z"/></svg> }
function Sequence({states,arrows=false,pending='MASK',namespace='token'}:{states:string[];arrows?:boolean;pending?:string;namespace?:string}) {return <div className="dlm-sequence">{tokens.map((token,i)=><div className="dlm-unit" key={i}><div data-shared={`${namespace}-${i}`} className={'dlm-token '+states[i]}>{states[i]==='pending'?(arrows?'—':pending):token}</div>{arrows&&i<5&&<span className="dlm-arrow">→</span>}</div>)}</div>}
function arStates(step:number){return tokens.map((_,i)=>i<step-1?'existing':i===step-1?'active':'pending')}
const order=[0,2,1,1,2,0];
function masked(step:number,forward=false){return tokens.map((_,i)=>forward?(order[i]<step?'pending':'existing'):(order[i]<step-1?'existing':order[i]===step-1?'active':'pending'))}
function Matrix({kind,step}:{kind:string;step:number}) {return <div className="dlm-matrix-wrap"><div className="dlm-axis">Key positions →</div>{kind==='causal'&&<div className="dlm-matrix-token-labels">{tokens.map((t,i)=><span key={i}>{t}</span>)}</div>}<div className="dlm-matrix">{Array.from({length:36},(_,i)=>{const row=Math.floor(i/6),col=i%6;const mode=kind==='blockmask'?(['causal','bidirectional','blockmask'][step]):kind;const visible=mode==='causal'?col<=row:mode==='blockmask'?Math.floor(col/2)<=Math.floor(row/2):true;return <div key={i} data-shared={`mask-cell-${i}`} style={kind==='blockmask'&&step===2?{borderRight:col%2===1&&col<5?'3px solid #671372':undefined,borderBottom:row%2===1&&row<5?'3px solid #671372':undefined}:undefined} className={`${visible?'visible':''} ${kind==='causal'&&row===step&&visible?'selected':''} ${kind==='bidirectional'&&step>0&&(row===2||col===2)?'selected':''}`}/>})}</div><div className="dlm-axis">Query positions ↓</div></div>}
function Roof({step,shift}:{step:number;shift:boolean}) {return <div className="dlm-roof" data-shared="roofline"><svg viewBox="0 0 1000 460" role="img" aria-label="Schematic roofline, not measured data"><path d="M100 40V390H950" fill="none" stroke="#2B2B2B" strokeWidth="3"/><path d="M100 360L600 90H920" fill="none" stroke="#671372" strokeWidth="5"/><circle cx="600" cy="90" r="6" fill="#671372"/><text x="610" y="125">Ridge point</text>{step>=1&&<><circle cx="280" cy="263" r="12" fill="#D97A2B"/><text x="315" y="320">AR decode</text></>}{shift&&<><path d="M280 263 Q420 275 555 180" stroke="#B65B89" strokeWidth="4" strokeDasharray="9 7" fill="none"/><text x="360" y="110">Potential shift →</text></>}<text x="120" y="60">Memory ceiling</text><text x="660" y="60">Compute ceiling</text><text x="340" y="440">Arithmetic intensity (FLOP / byte) →</text><text transform="translate(35 330) rotate(-90)">Performance (FLOP / s) →</text></svg><p>Schematic · not measured data</p>{step>=2&&<Formula id="S20"/>}</div>}
function Diagram({page,step}:{page:Page;step:number}) {
 switch(page.kind){
 case 'ar':return page.id==='S02'?<OpeningScene step={step}/>:<RolloutScene step={step}/>;
 case 'tokens':return <TokenScene step={step}/>;
 case 'maskforward':return <><Sequence states={masked(step,true)}/><p className="dlm-caption">Illustrative corruption schedule</p></>;
 case 'maskreverse':return <><Sequence states={masked(step<=1?0:step-1)}/>{step===1&&<p className="v2-predictions">Toy predictions: The? · … · mat?</p>}<p className="dlm-caption">{step===0?'Start with masked positions':step===1?'Predict positions, then select a subset':`Commit subset · iteration ${step-1} / 3`} · illustrative</p></>;
 case 'compare':return <div className="dlm-compare"><div className="dlm-compare-row"><div><h2>Autoregressive</h2><p>Position {step} / 6</p></div><Sequence namespace="compare-ar" states={arStates(step)} pending="—"/></div><div className="dlm-compare-row"><div><h2>Masked diffusion</h2><p>{step>3?'Done':`Iteration ${Math.min(step,3)} / 3`}</p></div><Sequence namespace="compare-diffusion" states={step>3?tokens.map(()=>'existing'):masked(step)}/></div><p className="dlm-compare-note">Illustrative states · not a latency benchmark</p></div>;
 case 'bidirectional':return <InvalidationScene step={step}/>;
 case 'formula':if(page.id.startsWith('A'))return <AppendixScene id={page.id}/>;if(page.id==='S07'||page.id==='S36')return <FactorizationScene step={step} block={page.id==='S36'}/>;if(page.id==='S10')return <LearningScene step={step}/>;if(page.id==='S31')return <CostScene/>;return <Generic page={page} step={step}/>;
 case 'causal':case 'blockmask':return <>{page.kind==='blockmask'&&<div className="dlm-mask-mode">{['Causal','Bidirectional','Block-causal'][step]}</div>}<Matrix kind={page.kind} step={step}/><p className="dlm-caption">{page.kind==='causal'?'Each query sees itself and earlier keys':['Each position sees its prefix','Positions can attend across the sequence','Within a block: bidirectional · across blocks: causal'][step]}</p></>;
 case 'roof':case 'roofshift':return <Roof step={page.kind==='roofshift'?2:step} shift={page.kind==='roofshift'&&step>0}/>;
 case 'diffusion':case 'paradigms': {const steps=[0,5,10,15,20,25,30];const captured=steps.map(s=>diffusionFrames[`./assets/diffusion/step-${String(s).padStart(2,'0')}.png`]);if(page.kind==='paradigms' && captured.every(Boolean))return page.id==='S04'?<ParadigmScene step={step} frames={captured}/>:<TimelineScene step={step} frames={captured}/>;const index=Math.min(step,6);return <div className="dlm-diffusion">{captured.every(Boolean)?<><div className="dlm-picture">{captured.map((src,i)=><img key={steps[i]} src={src} data-visible={i===index} aria-hidden={i!==index} alt={i===index?`VAE decode of sampled latent after ${steps[index]} DDIM steps`:''}/>)}</div><div className="dlm-flow">DDIM denoising · step {steps[index]} / 30</div><p className="dlm-caption">VAE preview of one sampled trajectory · Stable Diffusion 1.5</p></>:<div className="dlm-pending-trajectory">Model trajectory not yet available.<br/><small>Run the capture notebook to generate real intermediate frames.</small></div>}</div>}
 case 'attention':return <AttentionScene step={step}/>;
 case 'agenda':return <div className="dlm-agenda">{['Generative Paradigms','Autoregressive Inference Systems','Diffusion Language Models','Block Diffusion & Systems Co-design'].map((item,i)=><div key={item} style={{opacity:i<=step?1:0}}><span>0{i+1}</span><strong>{item}</strong></div>)}</div>;
 case 'blockcache':return <BlockCacheScene step={step}/>;
 case 'cache':return <CacheScene step={step}/>;
 case 'prefill':return <PrefillScene step={step}/>;
 case 'training':return <TrainingScene step={step}/>;
 case 'memory':return <MemoryScene step={step}/>;
 case 'chain':return <DependencyScene/>;
 case 'discrete':return page.id==='S25'?<DiscreteScene/>:<CorruptionScene image={diffusionFrames['./assets/diffusion/step-30.png']}/>;
 case 'tradeoffs':return <TradeoffsScene step={step}/>;
 case 'codesign':return <CodesignScene step={step}/>;
 case 'candidates':return <CandidateScene step={step}/>;
 case 'performance':return <MeasurementScene/>;
 case 'tradeofftable':return <TradeoffScene/>;
 case 'flash':return <FlashScene step={step}/>;
 case 'paged':return <PagedScene step={step}/>;
 case 'weights':return <WeightsScene step={step}/>;
 case 'blocks':case 'blockdecode':case 'blocksizes':return <BlockScene kind={page.kind} step={step}/>;
 case 'confidence':return <div className="dlm-stack"><h2>Toy confidence · select positions ≥ 0.8</h2><div className="dlm-sequence">{[.92,.61,.84,.55,.71,.96].map((v,i)=><div className={'dlm-token '+(step>0&&v>=.8?'active':'pending')} key={i}>{v.toFixed(2)}</div>)}</div><p className="dlm-caption">Illustrative scores; not measured model calibration</p></div>;
 case 'three':return <div className="dlm-stack">{['AR','Full-sequence diffusion','Block diffusion'].map((x,i)=><div key={x}><h2>{x}</h2><Sequence namespace={`paradigm-${i}`} pending={i===0?"—":"MASK"} states={i===0?arStates(step):i===1?masked(Math.min(step,3)):tokens.map((_,j)=>j<2?'existing':j<4&&j-2<Math.max(0,step-1)?'active':'pending')}/></div>)}</div>;
 case 'references':return <ol className="dlm-refs" start={step*2+1}>{[...references].sort((a,b)=>a.authors.localeCompare(b.authors)).slice(step*2,step*2+2).map(ref=>{const source=published[ref.id];const url=source?.url??`https://doi.org/10.48550/arXiv.${ref.id}`;return <li key={ref.id}>{ref.authors} ({ref.year}). {ref.title}. {ref.id==='10.1145/1498765.1498785'?<><i>Communications of the ACM, 52</i>(4), 65–76</>:<i>{source?.venue??'arXiv'}</i>}. <a href={url} target="_blank" rel="noreferrer">{url.includes('doi.org')?'DOI':'Source'}</a></li>})}</ol>;
 default: return <Generic page={page} step={step}/>;
 }
}
function Generic({page,step}:{page:Page;step:number}) {const text:Record<string,string[]>={candidates:['The cat sat on the …','mat','floor','chair'],prefill:['Prompt → Prefill','Parallel positions','Decode → one new position'],memory:['HBM','Weights + KV traffic','Compute / SRAM'],flash:['Naive: scores → HBM','Tiled attention','Fewer HBM transfers · exact attention'],paged:['Logical blocks','Block table','Physical KV pages'],chain:['KV Cache','FlashAttention','PagedAttention','Sequential dependency →'],weights:['One position','Shared weights','Multiple positions'],discrete:['Continuous pixels','Gaussian noise','Discrete tokens → [MASK]'],training:['Masked sequence','Transformer','Predict masked positions'],tradeoffs:['Recomputation','Cache reuse','Quality'],codesign:['Generation','Dependency','Hardware'],performance:['Latency','Tokens / second','Memory','Quality'],tradeofftable:['AR: sequential positions · prefix cache','Full diffusion: iterative · changing context','Block diffusion: block-causal · prefix reuse']}; const items=text[page.kind]??[];return <div className="dlm-generic">{page.note&&<div className="dlm-formula">{['S07','S10','S31','S36'].includes(page.id)?<Formula id={page.id}/>:page.note}</div>}{items.map((t,i)=><div className="dlm-generic-item" style={{opacity:page.steps&&i>step?.2:1}} key={t}>{t}</div>)}</div>}
function Slide({slide,step,still}:SlideRenderProps){const page=pages.find(p=>p.id===slide.id)!;const bookend=page.kind==='cover'||page.kind==='closing';return <section className={'dlm-slide dlm-'+page.kind} data-still={still} data-slide-id={page.id} data-step={step}>
 {bookend?<><Fluid closing={page.kind==='closing'}/><div className="dlm-bookend"><div className="dlm-kicker">SITCON · DIFFUSION LANGUAGE MODELS</div><h1>{page.kind==='cover'?<>Parallelizing the<br/>Unparallelizable:<br/><span>Systems for Diffusion LMs</span></>:page.title}</h1><p>{page.kind==='cover'?'From sequential decoding to model–system co-design':page.note}</p></div></>:<><div className="dlm-corner top"/><div className="dlm-corner bottom"/>{page.kind==='section'?<div className="dlm-section"><h1>{page.title}</h1><p>{page.note}</p></div>:<><header className="dlm-heading"><h1>{page.title}</h1></header>{!['question','conclusion'].includes(page.kind)&&<main className="dlm-scene">{(['diffusion','paradigms'].includes(page.kind)||page.id==='S26')?<FrameGate><Diagram page={page} step={step}/></FrameGate>:<Diagram page={page} step={step}/>}</main>}{page.kind==='conclusion'&&step>0&&<div className="dlm-conclusion-note">{page.note}</div>}</>}<footer><span>{page.source?.split(', ').map((code,i)=>{const ref=references[Number(code.slice(1))-1];return ref?<span key={code}>{i>0?' · ':''}<a href={published[ref.id]?.url??`https://arxiv.org/abs/${ref.id}`} target="_blank" rel="noreferrer">{ref.short}</a></span>:null})}{(['diffusion','paradigms'].includes(page.kind)||page.id==='S26')&&<>{page.source?' · ':''}<a href="https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5" target="_blank" rel="noreferrer">Stable Diffusion 1.5 model</a></>}</span><span>{page.id}</span></footer></>}
 </section>}
type SharedBox={left:number;top:number;width:number;height:number};
function animateShared(incoming:HTMLElement,boxes:Record<string,SharedBox>|undefined){const animations:Animation[]=[];const slide=incoming.querySelector<HTMLElement>('.dlm-slide');const scale=(slide?.getBoundingClientRect().width??1600)/1600||1;const paired=new Set<string>();incoming.querySelectorAll<HTMLElement>('[data-shared]').forEach(node=>{const key=node.dataset.shared!,a=boxes?.[key];if(!a||paired.has(key))return;paired.add(key);const b=node.getBoundingClientRect();if(!a.width||!b.width||!a.height||!b.height)return;if(Math.abs(a.left-b.left)<.5&&Math.abs(a.top-b.top)<.5&&Math.abs(a.width-b.width)<.5&&Math.abs(a.height-b.height)<.5)return;animations.push(node.animate([{transform:`translate(${(a.left-b.left)/scale}px,${(a.top-b.top)/scale}px) scale(${a.width/b.width},${a.height/b.height})`},{transform:'none'}],{duration:440,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'}));});return animations;}
const transition:TransitionDefinition={name:'sitcon',capture:(current)=>{const boxes:Record<string,SharedBox>={};current.querySelectorAll<HTMLElement>('[data-shared]').forEach(node=>{const key=node.dataset.shared!;if(boxes[key])return;const {left,top,width,height}=node.getBoundingClientRect();boxes[key]={left,top,width,height};});return boxes;},animateStep:({current,snapshot})=>animateShared(current,snapshot as Record<string,SharedBox>),animate:()=>[]};
export const sitconDlm=defineDeck({id:'sitcon-dlm',title:'Parallelizing the Unparallelizable: Systems for Diffusion LMs',description:'From sequential decoding to model–system co-design.',stopAfter:'S46',size:{width:1600,height:900},slides:pages.filter(p=>!p.id.startsWith('A')||['A01','A02','A05','A06'].includes(p.id)).map(p=>({id:p.id,title:p.title,steps:p.steps??1})),RenderSlide:Slide,transition,handout:{title:'講者備註',href:notesUrl},previews:[{slideId:'S01'},{slideId:'S14'},{slideId:'S16'},{slideId:'S20'},{slideId:'S30'},{slideId:'S38'},{slideId:'S46'}],chapters:[{id:'opening',title:'Opening',slideId:'S01'},{id:'paradigms',title:'Two Generative Paradigms',slideId:'S04'},{id:'systems',title:'Autoregressive Inference Systems',slideId:'S12'},{id:'combine',title:'Can We Combine Them?',slideId:'S22'},{id:'ddlm',title:'Discrete Diffusion Language Models',slideId:'S26'},{id:'block',title:'Block Diffusion',slideId:'S34'},{id:'conclusion',title:'Discussion & Conclusion',slideId:'S43'},{id:'appendix',title:'Appendix',slideId:'appendix-title'},{id:'references',title:'References',slideId:'refs'}]});
