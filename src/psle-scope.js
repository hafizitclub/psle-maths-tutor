function mathTaxonomy(tax){
 const topics=tax.topics.filter(t=>t.subject==='Mathematics'),ids=new Set(topics.map(t=>t.id));
 if(!topics.length)throw Error('Mathematics curriculum is empty');
 // Do not infer a new prerequisite through an unrelated subject.
 const deps=tax.deps.filter(([a,b])=>ids.has(a)&&ids.has(b));
 const hidden={...tax.hidden,topics:(tax.hidden?.topics||[]).filter(t=>t.subject==='Mathematics')};
 const known=new Set([...ids,...hidden.topics.map(t=>t.id)]);
 const aliases=Object.fromEntries(Object.entries(tax.aliases||{}).filter(([,id])=>known.has(id)));
 return {...tax,scope:'mathematics',topics,deps,aliases,hidden};
}

function scopedPack(pack,g){
 if(g.scope!=='mathematics')return pack;
 if(!pack||!Array.isArray(pack.topics)||!pack.topics.length)return null;
 const allowed=id=>g.byId[id]?.subject==='Mathematics';
 if(!pack.topics.every(t=>allowed(t.topicId)&&(t.teaches||[]).every(allowed)&&(t.questions||[]).every(q=>!q.skill||allowed(q.skill))))return null;
 if(pack.honors?.path&&pack.honors.path!=='declined'&&!allowed(pack.honors.path))return null;
 return pack;
}

function cleanScopeState(S,g,packs){
 if(g.scope!=='mathematics')return S;
 const valid=id=>g.byId[id]?.subject==='Mathematics';
 const active=it=>!it||valid(it.topicId)&&(!it.packKey||!packs||!!packs[String(it.packKey).split(':')[0]]);
 if(!active(S.current))S.current=null;
 if(!active(S.miniHold))S.miniHold=null;
 if(S.mini&&!valid(S.mini.topicId)){S.mini=null;S.current=S.miniHold||null;S.miniHold=null;S.grindTrail=null;}
 if(S.grindTrail&&S.grindTrail.subject!=='Mathematics')S.grindTrail=null;
 for(const k of ['focus','packFocus'])if(S[k]&&!valid(S[k]))S[k]=null;
 if(S.placement?.queue)S.placement.queue=S.placement.queue.filter(valid);
 if(S.reinforce?.queue){S.reinforce.queue=S.reinforce.queue.filter(valid);if(!S.reinforce.queue.length)S.reinforce=null;}
 if(S.requeue)S.requeue=S.requeue.filter(x=>valid(x.item?.topicId));
 if(S.recent)S.recent=S.recent.filter(valid);
 if(packs&&S.questFocus&&!packs[S.questFocus])S.questFocus=null;
 return S;
}

export {mathTaxonomy,scopedPack,cleanScopeState};
