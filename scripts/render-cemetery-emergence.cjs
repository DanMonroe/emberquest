// Pack user-project ImageGen six-pose sheet into the original 72px logical
// skeleton canvas (4x HD), preserving fixed foot anchor and one shared scale.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const [source]=process.argv.slice(2);assert.ok(source,'Supply six-pose ImageGen sheet');
const out=process.env.EQ_OUTPUT||path.join(__dirname,'../public/images/agents/hd');fs.mkdirSync(out,{recursive:true});
const run=args=>execFileSync('magick',args,{maxBuffer:32*1024*1024}).toString().trim();
const [W,H]=run(['identify','-format','%w %h',source]).split(/\s+/).map(Number);assert.equal(W%3,0);assert.equal(H%2,0);
const cellW=W/3,cellH=H/2,scale=0.44*512/cellH,w=Math.round(cellW*scale),h=Math.round(cellH*scale),canvas=288,gap=4,baseY=246,atlas={w:canvas*3+gap*4,h:canvas*2+gap*3};
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eq-emergence-')),frames={},files=[];
try{
 for(let i=0;i<6;i++){
  const col=i%3,row=Math.floor(i/3),f=path.join(tmp,i+'.png');
  // Row 1 soil baseline is 93% of the cell; row 2 is 88%. Both are registered
  // to the same ground contact. Suppress the low-alpha ambient vignette.
  const y=baseY-Math.round(h*(row===0?.93:.88)),x=Math.round(125-w/2);
  run(['-size',canvas+'x'+canvas,'xc:none','(',source,'-crop',cellW+'x'+cellH+'+'+col*cellW+'+'+row*cellH,'+repage','-channel','A','-level','42%,100%','+channel','-resize',w+'x'+h+'!',')','-geometry','+'+x+'+'+y,'-compose','Over','-composite',f]);
  const px=gap+col*(canvas+gap),py=gap+row*(canvas+gap);
  frames['skeleton/emerge-'+(i+1)+'.png']={frame:{x:px,y:py,w:canvas,h:canvas},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:canvas,h:canvas},sourceSize:{w:canvas,h:canvas}};
  files.push([f,px,py]);
 }
 const cmd=['-size',atlas.w+'x'+atlas.h,'xc:none'];for(const [f,x,y] of files)cmd.push(f,'-geometry','+'+x+'+'+y,'-compose','Over','-composite');
 run([...cmd,'-quality','94',path.join(out,'cemetery-emergence.webp')]);
 fs.writeFileSync(path.join(out,'cemetery-emergence.json'),JSON.stringify({frames,meta:{image:'cemetery-emergence.webp',size:atlas,scale:'1'}},null,2)+'\n');
 console.log('Six poses registered',atlas);
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
