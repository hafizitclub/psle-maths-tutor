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
function serializeAnswer(mode, fields) {
  const raw=v=>String(v??'').trim();
  if(mode==='text')return raw(fields.text)?{ok:true,value:raw(fields.text)}:{ok:false,message:'Enter your answer first.'};
  if(mode!=='fraction'&&mode!=='mixed')return {ok:false,message:'Choose an answer format.'};
  const n=raw(fields.numerator),d=raw(fields.denominator),w=raw(fields.whole);
  if(!/^\d{1,9}$/.test(n)||!/^\d{1,9}$/.test(d))return {ok:false,message:'Enter a whole number in both fraction boxes (up to 9 digits).'};
  if(Number(d)===0)return {ok:false,message:'The denominator cannot be zero.'};
  if(mode==='mixed'){
    if(!/^\d{1,9}$/.test(w)||Number(w)===0)return {ok:false,message:'Enter a positive whole number, or choose Fraction.'};
    if(Number(n)===0||Number(n)>=Number(d))return {ok:false,message:'A mixed number needs a proper, non-zero fractional part.'};
    return {ok:true,value:`${Number(w)} ${Number(n)}/${Number(d)}`};
  }
  return {ok:true,value:`${Number(n)}/${Number(d)}`};
}
root.PSLEMath=Object.freeze({fractionHTML,serializeAnswer});
})(globalThis);
