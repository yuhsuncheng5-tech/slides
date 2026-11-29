import katex from 'katex';
import 'katex/dist/katex.min.css';

const formulas: Record<string, string> = {
  S07: String.raw`p_\theta(x)=\prod_{i=1}^{L}p_\theta(x_i\mid x_{<i})`,
  S10: String.raw`x_t=\sqrt{\bar\alpha_t}x_0+\sqrt{1-\bar\alpha_t}\,\epsilon`,
  S13: String.raw`\operatorname{softmax}\!\left(\frac{QK^{\mathsf T}}{\sqrt{d_k}}\right)V`,
  S20: String.raw`P\leq\min(P_{\mathrm{peak}}, BW\cdot I)`,
  S31: String.raw`T\approx T_{\mathrm{init}}+\sum_s T_s+T_{\mathrm{overhead}}`,
  S36: String.raw`p_\theta(x)=\prod_{b=1}^{B}p_\theta(x^{(b)}\mid x^{(<b)})`,
};

export function MathText({tex,display=false}:{tex:string;display?:boolean}) {
  return <span className="dlm-math" dangerouslySetInnerHTML={{__html:katex.renderToString(tex,{displayMode:display,throwOnError:false,strict:'warn',output:'htmlAndMathml'})}}/>;
}
export function Formula({id}:{id:string}) {return formulas[id] ? <MathText tex={formulas[id]} display/> : null;}
