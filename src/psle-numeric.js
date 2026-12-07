function gcdBig(a,b){a=a<0n?-a:a;while(b){[a,b]=[b,a%b];}return a;}

function parseRational(value){
 let s=String(value??'').trim().replace(/[\u00a0\u202f]/g,' ').replace(/^\u2212/,'-').replace(/\s*percent$/i,'%');
 if(s.length>100)return null;
 // Only well-formed thousands grouping; never silently delete stray punctuation.
 s=s.replace(/(?<!\d)\d{1,3}(?:,\d{3})+(?!\d)/g,m=>m.replace(/,/g,''));
 if(/^-?\d{1,3}(?: \d{3})+(?:\.\d+)?(?:\s*%)?$/.test(s))s=s.replace(/ /g,'');
 let m;
 if(m=s.match(/^(-?)(\d{1,16})\s+(\d{1,16})\s*\/\s*(\d{1,16})$/)){
  const w=BigInt(m[2]),n=BigInt(m[3]),d=BigInt(m[4]);if(!d)return null;
  return {n:(m[1]? -1n:1n)*(w*d+n),d,type:'mixed',proper:w>0n&&n>0n&&n<d,simple:gcdBig(n,d)===1n};
 }
 if(m=s.match(/^(-?\d{1,16})\s*\/\s*(\d{1,16})$/)){
  const n=BigInt(m[1]),d=BigInt(m[2]);if(!d)return null;
  return {n,d,type:'fraction',simple:gcdBig(n,d)===1n};
 }
 if(m=s.match(/^(-?)(?:(\d{1,16})(?:\.(\d{1,16}))?|\.(\d{1,16}))\s*(%)?$/)){
  const f=m[3]||m[4]||'',n=BigInt((m[2]||'0')+f)*(m[1]?-1n:1n),pct=!!m[5];
  return {n,d:10n**BigInt(f.length)*(pct?100n:1n),type:pct?'percent':f.length?'decimal':'whole',places:f.length};
 }
 return null;
}

function sameValue(a,b,tolerance){
 if(!a||!b)return false;
 let diff=a.n*b.d-b.n*a.d;if(diff<0n)diff=-diff;
 if(diff===0n)return true;
 if(tolerance==null)return false;
 // Explicit tolerances are retained for estimation/measurement. Convert scientific notation
 // used by JS numeric tolerances to an exact decimal rational.
 let ts=String(tolerance),m=ts.match(/^(\d+)(?:\.(\d+))?[eE]([+-]?\d+)$/);
 if(m){const exp=Number(m[3])-(m[2]||'').length;if(Math.abs(exp)>30)return false;const digits=m[1]+(m[2]||'');ts=exp>=0?digits+'0'.repeat(exp):exp+digits.length>0?digits.slice(0,exp)+'.'+digits.slice(exp):'0.'+'0'.repeat(-exp-digits.length)+digits;}
 const t=parseRational(ts);return !!t&&t.n>=0n&&diff*t.d<=t.n*a.d*b.d;
}

function numericPolicy(prompt,form,needSimplest=false){
 const q=String(prompt??'');
 const dp=q.match(/\b(?:to|with|exactly|correct to)\s+(\d{1,2})\s+decimal places?\b/i);
 const places=dp?Number(dp[1]):undefined;
 if(/\b(?:as|to|in the form of)\s+(?:a\s+)?mixed number\b/i.test(q))form='mixed';
 const simplest=needSimplest||/\b(?:simplest form|lowest terms)\b/i.test(q);
 if(simplest&&!form)form='fraction';
 if(places!==undefined&&!form)form='decimal';
 return {form,simplest,places};
}

function markNumeric(given,expected,rule={},allowUnits=false){
 let a=parseRational(given),b=parseRational(expected);
 // Maintain Jane's optional unit suffix and currency support for authored numeric items.
 if(!a&&allowUnits){const s=String(given??'').trim().replace(/^\$\s*/,'').replace(/\s*[a-z][a-z .]*$/i,'').trim();a=parseRational(s);}
 if(!b&&allowUnits){b=parseRational(String(expected??'').trim().replace(/^\$\s*/,'').replace(/\s*[a-z][a-z .]*$/i,'').trim());}
 if(!a||!b)return false;
 if(!sameValue(a,b,rule.tolerance)){
  // Preserve Jane's gentle missing-percent-sign nudge.
  if((rule.form==='percent'||(allowUnits&&b.type==='percent'))&&a.type!=='percent'&&sameValue({...a,d:a.d*100n},b,rule.tolerance))return 'wrongForm';
  return false;
 }
 if(a.type==='mixed'&&!a.proper)return 'wrongForm';
 if(rule.form==='fraction'&&!['fraction','mixed'].includes(a.type))return 'wrongForm';
 if(rule.form==='mixed'&&a.type!=='mixed')return 'wrongForm';
 if(rule.form==='percent'&&a.type!=='percent')return 'wrongForm';
 if(rule.form==='decimal'&&!['decimal','whole'].includes(a.type))return 'wrongForm';
 if(rule.form==='whole'&&!(a.type==='whole'||(a.type==='decimal'&&a.n%a.d===0n)))return 'wrongForm';
 if(rule.places!==undefined&&(!['decimal','whole'].includes(a.type)||a.places!==rule.places))return 'wrongForm';
 if(rule.simplest&&['fraction','mixed'].includes(a.type)&&!a.simple)return 'notSimplest';
 return true;
}

export {parseRational,sameValue,numericPolicy,markNumeric};
