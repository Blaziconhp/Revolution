const fs=require('fs'),assert=require('node:assert/strict')
const js=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
let mainEl={};global.document={querySelector:()=>mainEl,getElementById:()=>null};global.addEventListener=()=>{}
eval(js.split('function gate()')[0].replace(/$/,'')+'\n'+js.slice(js.indexOf('function gate()'),js.lastIndexOf('gate()'))+`
;(async()=>{
salt=bytes(16);key=await derive('fictional test only',salt)
db={logs:{[today]:{kg:80,meals:[{food:'<test>',kcal:'320'}]},[shift(today,-1)]:{kg:82},[shift(today,-7)]:{kg:95}},lang:2,start:today}
assert.equal(avg('kg',7),81)
let blob=await seal(db,key,salt);assert.deepEqual((await unseal('fictional test only',blob))[0],db)
await assert.rejects(unseal('wrong',blob))
for(page=0;page<5;page++){draw();assert.ok(mainEl.innerHTML.includes('<h1>'));assert.ok(!mainEl.innerHTML.includes('<test>'))}
console.log('Render, escaping, rolling average, encryption and wrong-passphrase checks passed')
})()`)
