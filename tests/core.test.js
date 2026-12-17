import test from 'node:test'
import assert from 'node:assert/strict'
import { mapFoodRow, scaleFoodNutrition, aggregateNutrition } from '../src/utils/foodNutrition.js'
import { calculateScores, getDominantDosha } from '../src/utils/doshaCalculator.js'

test('catalog columns, scaling, incomplete totals and real zeros', () => {
  const food = mapFoodRow({dish_name:'Test', calories:178.05, fat:0, carbs:10})
  const item = scaleFoodNutrition(food,150)
  assert.equal(food.dishName,'Test')
  assert.equal(item.calories,267.08)
  assert.equal(item.fats,0)
  assert.equal(item.protein,null)
  assert.equal(aggregateNutrition([item,item]).carbohydrates,30)
  assert.equal(aggregateNutrition([item,{}]).calories,null)
  assert.equal(scaleFoodNutrition(food,0).calories,null)
})

test('add scores and keep exact ties', () => {
  const scores = calculateScores([{id:1},{id:2}],{1:{scores:{vata:2,pitta:0,kapha:1}},2:{scores:{vata:0,pitta:2,kapha:0}}})
  assert.deepEqual(scores,{vata:2,pitta:2,kapha:1})
  assert.equal(getDominantDosha(scores),'Vata-Pitta')
})

import {scoreShares} from '../src/utils/doshaCalculator.js'
import {seasonForMonth} from '../src/utils/seasonUtils.js'

test('signed scores, nutrition portions and season boundaries',()=>{
  assert.equal(scoreShares({vata:27,pitta:1,kapha:-4}),null)
  assert.deepEqual(scoreShares({vata:2,pitta:1,kapha:1}),{vata:50,pitta:25,kapha:25})
  assert.deepEqual([50,100,200].map(g=>scaleFoodNutrition({calories:117.19},g).calories),[58.6,117.19,234.38])
  assert.deepEqual(Array.from({length:12},(_,m)=>seasonForMonth(m)),['shishira','vasanta','grishma','varsha','sharad','hemanta'].flatMap(s=>[s,s]))
})
