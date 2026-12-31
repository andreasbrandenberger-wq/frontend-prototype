import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const raw=readFileSync(new URL('./nutrition-tools.js',import.meta.url),'utf8').replace("import catalog from './food-catalog.json';",'const catalog='+readFileSync(new URL('./food-catalog.json',import.meta.url),'utf8')+';');
const {FOOD_COUNT,searchFoods,parseLabel,validWeight,validSteps,DIETS}=await import('data:application/javascript;base64,'+Buffer.from(raw).toString('base64'));
assert(FOOD_COUNT>1100);
for(const [term,lang] of [['Banane','de'],['banana','en'],['Apfel','de'],['apple','en'],['Haferflocken','de'],['oats','en']]){const r=searchFoods(term,lang);assert(r.length,term);assert(r.every(v=>Number.isFinite(v.kcal)&&v.name));}
assert.equal(searchFoods('150 g Banane','de')[0].grams,150);assert.equal(searchFoods('30 grams banana','en')[0].grams,30);assert.equal(searchFoods('9000 g banana','en').length,0);
assert.deepEqual(parseLabel('pro 100 g\nEnergie 420 kJ 100 kcal\nFett 3,1 g\nKohlenhydrate 15 g\nEiweiss 5 g'),{kcal:100,p:5,c:15,f:3.1});
assert.deepEqual(parseLabel('per 100 ml\nEnergy 150 kcal\nFat 2 g\nCarbohydrates 18 g\nProtein 7 g'),{kcal:150,p:7,c:18,f:2});
for(const x of ['pro 100 g\nEnergie 420 kJ 100 kcal\nFett 3.1 9g\nKohlenhydrate 15 g\nEiweiss 5 g','Energy 150 kcal\nFat 2 g\nCarbohydrates 18 g\nProtein 7 g','per 100 g\nEnergy 150 kcal 30 kcal\nFat 2 g\nCarbs 18 g\nProtein 7 g','per 100 g\nEnergy 150 kcal\nFat 2 g\nCarbs 18 g\nProtein 700 g','per 100 g\nper serving\nEnergy 150 kcal\nFat 2 g\nCarbs 18 g\nProtein 7 g']) assert.equal(parseLabel(x),null);
assert.equal(validWeight('72,4'),72.4);assert.equal(validWeight('19'),null);assert.equal(validWeight('NaN'),null);assert.equal(validSteps('2000'),2000);assert.equal(validSteps('0'),0);assert.equal(validSteps('1.5'),null);assert.equal(validSteps('200001'),null);assert.equal(DIETS.length,5);
console.log('Nutrition tools: catalog, bilingual search, labelled-value parsing, ranges and options passed.');
