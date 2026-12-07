'use strict';
// Presentation only; never changes the submitted answer. No network dependency.
(function(root){
function fractionHTML(text, escape) {
  text=String(text??'');
  const re=/(?<![\w./:@])(?:(\d+)[ \t]+)?(\d+)[ \t]*\/[ \t]*(\d+)(?![\w/]|[.]\d)/g;
  let out='',last=0;
  for(const m of text.matchAll(re)){
    const [raw,whole,num,den]=m;
    out+=escape(text.slice(last,m.index));
    out+=`<math class="psle-fraction" aria-label="${escape(raw)}"><mrow>${whole!==undefined?`<mn>${whole}</mn><mspace width="0.12em"></mspace>`:''}<mfrac><mn>${num}</mn><mn>${den}</mn></mfrac></mrow></math>`;
    last=m.index+raw.length;
  }
  return out+escape(text.slice(last));
}
root.PSLEMath=Object.freeze({fractionHTML});
})(globalThis);
