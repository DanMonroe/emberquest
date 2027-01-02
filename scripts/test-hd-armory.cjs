const fs=require('fs'),assert=require('node:assert/strict');
let rows=[],ids={},reduced=false;
function node(){return {parentElement:{},children:[],append(...cs){for(let c of cs){if(c.className==='row')rows.push(c);this.children.push(c)}},setAttribute(){}}}
let document={getElementById:id=>ids[id]??=node(),createElement:node,querySelectorAll:()=>rows};
class Image{}
const matchMedia=()=>({matches:reduced});
let script=fs.readFileSync('public/hd-armory/index.html','utf8').split('<script>')[1].split('</script>')[0];
eval(script+`
let cases=0;
for(let a of rows[0].children)for(let b of rows[1].children)for(let c of rows[2].children){
 a.onclick();b.onclick();c.onclick();assert(!ids.stage.innerHTML.includes('undefined'));assert.equal(ids.stage.innerHTML.includes('scale(1 -1)'),selection[1]!==3);cases++;
}
for(let dir of ['west','east']){
 ids[dir].onclick();assert(timer);ids.pause.onclick();assert(!timer);
 assert.equal(selection[0],2);
 for(let a of rows[0].children)for(let b of rows[1].children)for(let c of rows[2].children){
 a.onclick();b.onclick();c.onclick();assert(!timer&&facing);
 for(let i=0;i<8;i++){
   ids.step.onclick();
   for(let el of [ids.stage,ids.mini]){
    const svg=el.innerHTML;
    assert.equal(svg.includes('scale(-1 1)'),dir==='west');
    assert(!/NaN|undefined/.test(svg));
    const file=['walk','steel','dragon'][selection[0]]+frame+'.webp';
    assert(svg.includes(file)&&fs.existsSync('public/hd-armory/'+file));
    assert.equal(svg.includes('scale(1 -1)'),selection[1]!==3);
    if(selection[1]!==3){
      const pitch=Number(svg.split('rotate(')[1].split(')')[0]);
      const [wrist]=grips[selection[0]][frame];
      const shift=selection[0]===2?[0,0,12,13,0,0,13,13][frame]:0;
      // The unmirrored blade must lead both the fist and the torso.
      const reach=[81,97,62][selection[1]];
      const forward=wrist+shift+reach*Math.sin(pitch*Math.PI/180);
      assert(pitch>0 && pitch<90 && forward>114 && forward<199);
    }
    assert.equal(svg.includes('item'+(selection[1]+3)+'.webp'),selection[1]!==3);
    if(selection[2]!==3)assert(svg.includes('item'+selection[2]+'.webp'));
   }
   cases++;
 }
 }
}
reduced=true;ids.east.onclick();assert(!timer);ids.pause.onclick();assert(timer);rows[0].children[1].onclick();assert(timer&&facing&&selection[0]===1);ids.still.onclick();assert(!timer&&!facing);
for(let move of ['strike','block','hit']){
 for(let armor=0;armor<3;armor++){
 rows[0].children[armor].onclick();
 ids[move].onclick();
 assert.equal(selection[0],armor);assert(!timer);
 for(let side=0;side<2;side++){
 ids.mirror.onclick();
 for(let b of rows[1].children)for(let c of rows[2].children){
 b.onclick();c.onclick();
 for(let i=0;i<clips[move].length;i++){
 ids.step.onclick();
 const idx=clips[move][frame];
 const file=armor===0?'combat'+idx+'.webp':['','steel','dragon'][armor]+'-combat'+Math.floor(idx/4)+'.webp';
 assert.equal(selection[0],armor);
 assert.equal(action,move);
 assert(fs.existsSync('public/hd-armory/'+file));
 for(let el of [ids.stage,ids.mini]){
 const svg=el.innerHTML;
 if(armor)assert(svg.includes('x="'+(-192*(idx%4))+'" href="'+file+'"') && svg.includes('Cell)'));
 assert(svg.includes(file)&&!/NaN|undefined/.test(svg));
 assert.equal(svg.includes('scale(-1 1)'),facing===-1);
 assert.equal(svg.includes('item'+(selection[1]+3)+'.webp'),selection[1]!==3);
 if(selection[2]!==3)assert(svg.includes('item'+selection[2]+'.webp'));
 }
 cases++;
 }
 }
 }
}
 ids.step.onclick();
 const previous=[action,frame,facing,selection[1],selection[2]];
 rows[0].children[1].onclick();
 assert.deepEqual([action,frame,facing,selection[1],selection[2]],previous);
 assert(!timer);
 ids.pause.onclick();const running=timer;assert(running);
 rows[0].children[2].onclick();assert.equal(timer,running);
 assert.deepEqual([action,frame,facing,selection[1],selection[2]],previous);
 ids.pause.onclick();
}
ids.still.onclick();assert(!timer&&!action&&!facing);
console.log(cases,'cases passed')
`);