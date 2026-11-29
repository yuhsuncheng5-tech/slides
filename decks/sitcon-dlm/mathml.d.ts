import type { HTMLAttributes } from 'react';
type MathAttributes = HTMLAttributes<MathMLElement> & { encoding?: string };
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      munderover: MathAttributes;
      mrow: MathAttributes;
      mn: MathAttributes;
      msqrt: MathAttributes;
      mover: MathAttributes;
      mfrac: MathAttributes;
      semantics: MathAttributes;
      annotation: MathAttributes;
    }
  }
}
