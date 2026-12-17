const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('web/index.html','utf8').split('<script>')[1].split('</script>')[0];
const mock=`const nodes={}, document={getElementById:id=>nodes[id]??={append(){},replaceChildren(){},showModal(){},close(){},scrollIntoView(){}},createElement:()=>({setAttribute(){}}),addEventListener(){}},localStorage={getItem(){},setItem(){}};
function queueSave(){};let confirm=()=>true;`;
const code=mock+s+['moves','analytics','encouragement','preferences'].map(n=>fs.readFileSync('web/'+n+'.js','utf8')).join('\n')+`
const assert=require('node:assert/strict');
assert.equal(moves.length,10);assert.equal(basePick('2026-12-17'),0);
assert.equal(basePick('2026-12-18'),9);assert.equal(basePick('2026-12-19'),8);
assert.equal(rotation.filter(x=>x===9||x===1).length,6);
for(const n of rotation)assert(n>=0&&n<moves.length);
real.feedback['2026-12-17']={exercise:0,difficulty:null,satisfaction:null,use:'',notes:''};
assert(valid(real));assert.equal(pick('2026-12-17'),0);
assert(video(9).includes('/shorts/'));assert(preview(8).includes('end=60'));
choose(today());assert($('move').textContent===moves[pick(today())][1]);assert($('encouragement').textContent.length>0);
$('watchClip').onclick();assert($('clipFrame').src.includes('end=60'));
assert(!document.getElementById('timer').textContent);
console.log('rotation, legacy history, validation, daily matching and short-preview controls passed');
`;
vm.runInNewContext(code,{require,console,Intl,Date,Set,JSON,Object,Math,Number,String,Array,structuredClone});
