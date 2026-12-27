// Run after extending the public collections. Keep the API validation lists synchronized.
import * as tables from './public/inventory.mjs'
import {writeFileSync,copyFileSync} from 'node:fs'
writeFileSync(new URL('./core/inventory.mjs',import.meta.url),Object.entries(tables).map(([key,value])=>'export const '+key+'='+JSON.stringify(value)).join('\n')+'\n')
copyFileSync(new URL('./public/model.mjs',import.meta.url),new URL('./core/model.mjs',import.meta.url))
copyFileSync(new URL('./public/patch.mjs',import.meta.url),new URL('./core/patch.mjs',import.meta.url))
console.log(Object.keys(tables.butterflyCatalog).length,'species studies,',Object.keys(tables.ornamentCatalog).length,'ornaments')
