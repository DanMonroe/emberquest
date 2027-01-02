// Keeps the classic 72x72 sprite coordinate space at 4x source density.
// The bear and rabbit reuse their original rest/attack timing and collisions.
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const input=process.argv[2];if(!input)throw Error('Specify 2x2 bear/rabbit artwork');
const out=path.resolve(__dirname,'../public/images/agents/hd'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eq-animals-'));
const run=args=>execFileSync('magick',args,{maxBuffer:20*1024*1024});
const [W,H]=run(['identify','-format','%w %h',input]).toString().split(' ').map(Number);
const cw=Math.floor(W/2),ch=Math.floor(H/2);
const frames={},files=[];
try{
  for(let i=0;i<4;i++){
    const cell=cw+'x'+ch+'+'+(i%2*cw)+'+'+Math.floor(i/2)*ch;
    const geometry=run([input,'-crop',cell,'+repage','-alpha','extract','-threshold','15%','-format','%@','info:']).toString().trim();
    const m=geometry.match(/^(\d+)x(\d+)\+(\d+)\+(\d+)$/);if(!m)throw Error('No sprite: '+geometry);
    const maxW=[164,96,112,112][i],maxH=[140,84,112,84][i],scale=Math.min(maxW/+m[1],maxH/+m[2]);
    const w=Math.round(+m[1]*scale),h=Math.round(+m[2]*scale),x=Math.round((i===0?142:144)-w/2),y=(i===0?236:224)-h;
    const f=path.join(tmp,i+'.png');
    run(['-size','288x288','xc:none','(',input,'-crop',cell,'+repage','-crop',geometry,'+repage','-resize',w+'x'+h+'!',')','-geometry','+'+x+'+'+y,'-compose','Over','-composite',f]);
    files.push(f);const name=i===0?'animals/bear1.png':'animals/rabbit-attack'+i+'.png';
    frames[name]={frame:{x:i%2*288,y:Math.floor(i/2)*288,w:288,h:288},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:288,h:288},sourceSize:{w:288,h:288}};
  }
  run(['montage',...files,'-tile','2x2','-geometry','288x288+0+0','-background','none','-quality','92',path.join(out,'woodland-animals.webp')]);
  fs.writeFileSync(path.join(out,'woodland-animals.json'),JSON.stringify({frames,meta:{image:'woodland-animals.webp',size:{w:576,h:576},scale:'1'}},null,2)+'\n');
}finally{fs.rmSync(tmp,{force:true,recursive:true})}
