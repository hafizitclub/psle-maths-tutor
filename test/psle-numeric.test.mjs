import {test} from 'node:test';
import assert from 'node:assert/strict';
import {markNumeric,numericPolicy} from '../src/psle-numeric.js';
const cases=[
  [
    "1/2",
    "2/4",
    {},
    true
  ],
  [
    "0.5",
    "1/2",
    {},
    true
  ],
  [
    "50%",
    "1/2",
    {},
    true
  ],
  [
    "12.5%",
    "1/8",
    {},
    true
  ],
  [
    "1 3/4",
    "7/4",
    {},
    true
  ],
  [
    "-1 1/2",
    "-3/2",
    {},
    true
  ],
  [
    "1/0",
    "1/2",
    {},
    false
  ],
  [
    "1 1/0",
    "1/2",
    {},
    false
  ],
  [
    "1 4/3",
    "7/3",
    {},
    "wrongForm"
  ],
  [
    "1 0/2",
    "1",
    {},
    "wrongForm"
  ],
  [
    "0 1/2",
    "1/2",
    {},
    "wrongForm"
  ],
  [
    "0.333333",
    "1/3",
    {},
    false
  ],
  [
    "0.5000001",
    "1/2",
    {},
    false
  ],
  [
    "0.333",
    "1/3",
    {
      "tolerance": 0.001
    },
    true
  ],
  [
    "0.3344",
    "1/3",
    {
      "tolerance": 0.001
    },
    false
  ],
  [
    "0.500001",
    "0.5",
    {
      "tolerance": 0.000001
    },
    true
  ],
  [
    "0.500002",
    "0.5",
    {
      "tolerance": 0.000001
    },
    false
  ],
  [
    "4/6",
    "2/3",
    {
      "form": "fraction",
      "simplest": true
    },
    "notSimplest"
  ],
  [
    "2 4/6",
    "8/3",
    {
      "form": "mixed",
      "simplest": true
    },
    "notSimplest"
  ],
  [
    "2 2/3",
    "8/3",
    {
      "form": "mixed",
      "simplest": true
    },
    true
  ],
  [
    "8/3",
    "8/3",
    {
      "form": "mixed"
    },
    "wrongForm"
  ],
  [
    "0.5",
    "1/2",
    {
      "form": "fraction"
    },
    "wrongForm"
  ],
  [
    "0.27",
    "27%",
    {
      "form": "percent"
    },
    "wrongForm"
  ],
  [
    "27",
    "27%",
    {
      "form": "percent"
    },
    "wrongForm"
  ],
  [
    "27 percent",
    "27%",
    {
      "form": "percent"
    },
    true
  ],
  [
    "52/100",
    "0.52",
    {
      "form": "decimal"
    },
    "wrongForm"
  ],
  [
    "12/4",
    "3",
    {
      "form": "whole"
    },
    "wrongForm"
  ],
  [
    "3.0",
    "3",
    {
      "form": "whole"
    },
    true
  ],
  [
    "0.50",
    "1/2",
    {
      "form": "decimal",
      "places": 2
    },
    true
  ],
  [
    "0.5",
    "1/2",
    {
      "form": "decimal",
      "places": 2
    },
    "wrongForm"
  ],
  [
    "0.500",
    "1/2",
    {
      "form": "decimal",
      "places": 2
    },
    "wrongForm"
  ],
  [
    "1,234",
    "1234",
    {},
    true
  ],
  [
    "1 234",
    "1234",
    {},
    true
  ],
  [
    "1,2",
    "12",
    {},
    false
  ],
  [
    "1e3",
    "1000",
    {},
    false
  ],
  [
    "3/4/5",
    "3/4",
    {},
    false
  ],
  [
    "0/4",
    "0",
    {
      "form": "fraction",
      "simplest": true
    },
    "notSimplest"
  ],
  [
    "9007199254740993",
    "9007199254740992",
    {},
    false
  ],
  [
    "2 3/4",
    "11/4",
    {},
    true
  ],
  [
    "$12.50",
    "12.5",
    {},
    true,
    true
  ],
  [
    "5 grams",
    "5",
    {},
    true,
    true
  ],
  [
    "1 1/2 cups",
    "3/2",
    {},
    true,
    true
  ],
  [
    "12%",
    "0.12",
    {
      "form": "percent"
    },
    true
  ],
  [
    "",
    "0",
    {},
    false
  ],
  [
    "0.000000000001",
    "0",
    {},
    false
  ]
];
for(const [a,b,rule,expected,units] of cases)test('exact '+JSON.stringify([a,b,rule]),()=>assert.equal(markNumeric(a,b,rule,units),expected));
const policies=[
  [
    "Express your answer as a mixed number in simplest form.",
    null,
    false,
    {
      "form": "mixed",
      "simplest": true
    }
  ],
  [
    "Round to 2 decimal places.",
    null,
    false,
    {
      "form": "decimal",
      "places": 2,
      "simplest": false
    }
  ],
  [
    "Simplify to lowest terms.",
    null,
    false,
    {
      "form": "fraction",
      "simplest": true
    }
  ],
  [
    "What is 3/4 + 1/2? A mixed number like 1 1/4 is fine!",
    null,
    false,
    {
      "form": null,
      "simplest": false
    }
  ]
];
for(const [q,f,s,expected] of policies)test('policy '+q,()=>{const actual=numericPolicy(q,f,s);for(const key of Object.keys(expected))assert.equal(actual[key],expected[key]);});
