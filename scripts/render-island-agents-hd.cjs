// Normalize the dog and cutter AI paintings to the original sprite frame
// dimensions and baseline. Neither config nor physical footprint is changed.
const fs=require('fs'), path=require('path'), os=require('os'), {execFileSync}=require('child_process');
const [dog,ship]=process.argv.slice(2);
if(!ship)throw Error('Usage: node scripts/render-island-agents-hd.cjs <3x2 dog sheet> <cutter png>');
const out=path.resolve(__dirname,'../public/images/agents/hd');
fs.mkdirSync(out,{recursive:true});
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eq-island-agents-'));
const run=args=>execFileSync('magick',args,{maxBuffer:20*1024*1024});
function dim(file){return run(['identify','-format','%w %h',file]).toString().trim().split(' ').map(Number);}
function bounds(file,clip){
  let a=['-alpha','extract','-threshold','15%','-format','%@','info:'];
  const s=run([file,...(clip?['-crop',clip,'+repage']:[]),...a]).toString().trim();
  const m=s.match(/^(\d+)x(\d+)\+(\d+)\+(\d+)$/);
  if(!m)throw Error('No opaque pixels: '+s);
  return {w:+m[1],h:+m[2],x:+m[3],y:+m[4],geometry:s};
}
function frame(x,y,w,h){return {frame:{x,y,w,h},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w,h},sourceSize:{w,h}};}
function atlas(name,frames,w,h){fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify({frames,meta:{image:name+'.webp',size:{w,h},scale:'1'}},null,2)+'\n');}
try {
  const [W,H]=dim(dog),cw=Math.floor(W/3),ch=Math.floor(H/2);
  const cells=Array.from({length:5},(_,i)=>{
    const clip=cw+'x'+ch+'+'+(i%3*cw)+'+'+Math.floor(i/3)*ch;
    return {clip,...bounds(dog,clip)};
  });
  const median=cells.slice(0,4).map(b=>b.w).sort((a,b)=>a-b)[2];
  // Classic dog has visible width 32–34 logical pixels, foot y≈62.
  // Allow a small width increase for the natural horizontal canine shape.
  const scale=Math.min(156/median,160/Math.max(...cells.map(b=>b.h)));
  const frames={},files=[];
  for(let i=0;i<cells.length;i++){
    const b=cells[i],w=Math.round(b.w*scale),h=Math.round(b.h*scale);
    const x=Math.round(154-w/2),y=248-h;
    const f=path.join(tmp,'dog-'+i+'.png');
    run(['-size','288x288','xc:none','(',dog,'-crop',b.clip,'+repage','-crop',b.geometry,'+repage','-resize',w+'x'+h+'!',')','-geometry','+'+x+'+'+y,'-compose','Over','-composite',f]);
    files.push(f);frames['dog/dog-'+i+'.png']=frame(i%3*288,Math.floor(i/3)*288,288,288);
  }
  const blank=path.join(tmp,'blank.png');run(['-size','288x288','xc:none',blank]);
  run(['montage',...files,blank,'-tile','3x2','-geometry','288x288+0+0','-background','none','-quality','91',path.join(out,'dog.webp')]);
  atlas('dog',frames,864,576);
  // Cutter: original 50×35 frame, rendered at 4× source resolution.
  const b=bounds(ship);
  run([ship,'-crop',b.geometry,'+repage','-resize','196x136','-gravity','center','-background','none','-extent','200x140','-quality','93',path.join(out,'cutter.webp')]);
  atlas('cutter',{'ships/cutter1.png':frame(0,0,200,140)},200,140);
  console.log('Dog 5 frames and cutter 1 frame registered.');
} finally {fs.rmSync(tmp,{recursive:true,force:true});}
