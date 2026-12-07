// Repeatable checks using Node 22+, in an isolated smoke-test learner directory.
import {spawnSync} from 'node:child_process';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const run=(args,all=false)=>{
 const r=spawnSync(process.execPath,args,{cwd:root,env:{...process.env,PSLE_ALL_SUBJECTS:all?'1':'0'},stdio:'inherit'});
 if(r.error)throw r.error;
 if(r.status!==0)throw Error(args.join(' ')+' failed (exit '+r.status+')');
};
try{
 run(['build.mjs']);
 run(['--test','test/psle-math-render.test.mjs','test/psle-answer-input.test.mjs','test/psle-numeric.test.mjs','test/psle-numeric-integration.test.mjs','test/psle-scope.test.mjs','test/psle-system.smoke.mjs']);
 if(process.argv.includes('--upstream')){
  try{run(['build.mjs'],true);run(['--test','test/*.test.mjs'],true);}
  finally{run(['build.mjs']);}
 }
 console.log('PSLE verification passed. Browser acceptance testing is still required.');
}catch(e){console.error(e.message);process.exitCode=1;}
