import {describe,it} from 'node:test'
import assert from 'node:assert/strict'
import {filterProducts} from './catalog.ts'
import type {Product} from '@/types'
const products=[{id:1,title:'Apple iPhone 16',category:'smartphones',description:'Laptop'},{id:2,title:'Apple MacBook Pro',category:'laptops'},{id:3,title:'Samsung Galaxy',category:'smartphones'}] as Product[]
describe('Независимые фильтры каталога',()=>{
  it('без фильтров возвращает весь каталог',()=>assert.equal(filterProducts(products,'','all').length,3))
  it('ищет по названию без категории, игнорирует регистр и пробелы',()=>assert.deepEqual(filterProducts(products,'  APPLE  ','all').map(p=>p.id),[1,2]))
  it('применяет категорию без поиска',()=>assert.deepEqual(filterProducts(products,'','smartphones').map(p=>p.id),[1,3]))
  it('объединяет оба фильтра по AND',()=>assert.deepEqual(filterProducts(products,'apple','smartphones').map(p=>p.id),[1]))
  it('не ищет совпадения в описании',()=>assert.equal(filterProducts(products,'Laptop','all').length,0))
  it('возвращает пустой результат для несовместимых фильтров',()=>assert.equal(filterProducts(products,'Samsung','laptops').length,0))
})
