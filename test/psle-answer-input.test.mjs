import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {publicItem} from '../src/engine.js';
const sandbox={};runInNewContext(readFileSync(new URL('../public/psle-math.js',import.meta.url),'utf8'),sandbox);
const {serializeAnswer}=sandbox.PSLEMath;
const cases=[
  [
    "text",
    {
      "text": " 50% "
    },
    "50%"
  ],
  [
    "text",
    {
      "text": " > "
    },
    ">"
  ],
  [
    "text",
    {
      "text": "help"
    },
    "help"
  ],
  [
    "text",
    {
      "text": " "
    },
    null
  ],
  [
    "fraction",
    {
      "numerator": "2",
      "denominator": "3"
    },
    "2/3"
  ],
  [
    "fraction",
    {
      "numerator": "12",
      "denominator": "5"
    },
    "12/5"
  ],
  [
    "fraction",
    {
      "numerator": "0",
      "denominator": "7"
    },
    "0/7"
  ],
  [
    "fraction",
    {
      "numerator": "04",
      "denominator": "06"
    },
    "4/6"
  ],
  [
    "fraction",
    {
      "numerator": "4",
      "denominator": "0"
    },
    null
  ],
  [
    "fraction",
    {
      "numerator": "",
      "denominator": "2"
    },
    null
  ],
  [
    "fraction",
    {
      "numerator": "1.5",
      "denominator": "2"
    },
    null
  ],
  [
    "fraction",
    {
      "numerator": "-1",
      "denominator": "2"
    },
    null
  ],
  [
    "fraction",
    {
      "numerator": "1234567890",
      "denominator": "2"
    },
    null
  ],
  [
    "mixed",
    {
      "whole": "2",
      "numerator": "3",
      "denominator": "4"
    },
    "2 3/4"
  ],
  [
    "mixed",
    {
      "whole": "1",
      "numerator": "5",
      "denominator": "12"
    },
    "1 5/12"
  ],
  [
    "mixed",
    {
      "whole": "2",
      "numerator": "4",
      "denominator": "6"
    },
    "2 4/6"
  ],
  [
    "mixed",
    {
      "whole": "0",
      "numerator": "1",
      "denominator": "2"
    },
    null
  ],
  [
    "mixed",
    {
      "whole": "1",
      "numerator": "0",
      "denominator": "4"
    },
    null
  ],
  [
    "mixed",
    {
      "whole": "2",
      "numerator": "5",
      "denominator": "4"
    },
    null
  ],
  [
    "mixed",
    {
      "whole": "2",
      "numerator": "2",
      "denominator": "2"
    },
    null
  ],
  [
    "mixed",
    {
      "whole": "2",
      "numerator": "1",
      "denominator": "0"
    },
    null
  ],
  [
    "mixed",
    {
      "whole": "",
      "numerator": "1",
      "denominator": "2"
    },
    null
  ]
];
for(const [mode,fields,expected] of cases)test('input '+mode+' '+JSON.stringify(fields),()=>{const r=serializeAnswer(mode,fields);assert.equal(r.ok?r.value:null,expected);});
const configs=[
  [
    {
      "kind": "math",
      "type": "input",
      "q": "What fraction is left?",
      "answer": "3/8"
    },
    "Mathematics",
    false,
    "fraction"
  ],
  [
    {
      "kind": "math",
      "type": "input",
      "q": "Express your answer as a mixed number.",
      "answer": "7/4"
    },
    "Mathematics",
    false,
    "mixed"
  ],
  [
    {
      "kind": "math",
      "type": "input",
      "q": "What is 3/4 + 1/2? (A mixed number like 1 1/4 is fine!)",
      "answer": "5/4"
    },
    "Mathematics",
    false,
    "fraction"
  ],
  [
    {
      "kind": "math",
      "type": "input",
      "q": "How many?",
      "answer": "7"
    },
    "Mathematics",
    false,
    "text"
  ],
  [
    {
      "kind": "math",
      "type": "input",
      "q": "Compare",
      "cmp": true,
      "answer": ">"
    },
    "Mathematics",
    false,
    null
  ],
  [
    {
      "kind": "pack",
      "type": "input",
      "numeric": true,
      "form": "decimal",
      "answer": "0.5"
    },
    "Mathematics",
    false,
    "text"
  ],
  [
    {
      "kind": "pack",
      "type": "input",
      "creative": true,
      "answer": "hi"
    },
    "Mathematics",
    false,
    null
  ],
  [
    {
      "kind": "math",
      "type": "input",
      "answer": "1/2"
    },
    "Science",
    false,
    null
  ],
  [
    {
      "kind": "math",
      "type": "mc",
      "answer": "1/2"
    },
    "Mathematics",
    false,
    null
  ],
  [
    {
      "kind": "math",
      "type": "input",
      "answer": "3/8",
      "bonus": {
        "q": "Write 3/8 as a decimal",
        "a": "0.375"
      }
    },
    "Mathematics",
    true,
    "text"
  ]
];
for(const [item,subject,bonus,expected] of configs)test('public input mode '+JSON.stringify(item)+' '+subject,()=>{const it={id:'test',topicId:'t',stage:bonus?'bonus':'main',...item};const p=publicItem(it,{byId:{t:{name:'Topic',subject,domain:'Fractions'}}});assert.equal(p.answerInput?.preferred??null,expected);assert.equal(Object.hasOwn(p,'answer'),false);});
