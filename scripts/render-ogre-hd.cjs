// Normalize a generated 3×3 transparent sprite atlas to the original
// 72×72 logical sprite (4× pixels), aligning feet consistently per frame.
const fs = require('fs');
const path = require('path');
const {execFileSync}=require('child_process');
const src=process.argv[2];
if(!src)throw Error('Usage: node scripts/render-ogre-hd.cjs <3x3 ogre sprite sheet.png>');
const out=path.join(__dirname,'../public/images/agents/hd');
fs.mkdirSync(out,{recursive:true});
const [W,H]=execFileSync('magick',['identify','-format','%w %h',src],{encoding:'utf8'}).trim().split(' ').map(Number);
const cw=Math.floor(W/3),ch=Math.floor(H/3),frameSize=288;
const frames={};
const sprites=[];
const scale=196/345; // match original idle height (49 logical px)
for(let n=0;n<9;n++){
  const x=(n%3)*cw,y=Math.floor(n/3)*ch;
  const clip=cw+'x'+ch+'+'+x+'+'+y;
  const alpha=execFileSync('magick',[src,'-crop',clip,'+repage','-alpha','extract','-depth','8','gray:-'],{maxBuffer:2e6});
  let minX=cw,maxX=0,minY=ch,maxY=0;
  for(let py=0;py<ch;py++)for(let px=0;px<cw;px++){
    if(alpha[py*cw+px]>50){minX=Math.min(minX,px);maxX=Math.max(maxX,px);minY=Math.min(minY,py);maxY=Math.max(maxY,py);}
  }
  let left=cw,right=0;
  const bottom=Math.max(minY,maxY-40);
  for(let py=bottom;py<=maxY;py++)for(let px=minX;px<=maxX;px++){
    if(alpha[py*cw+px]>50){left=Math.min(left,px);right=Math.max(right,px);}
  }
  const feet=(left+right)/2;
  const dx=Math.round(144-feet*scale),dy=Math.round(252-maxY*scale);
  const file='/tmp/eq-ogre-frame-'+n+'.png';
  const position=(dx>=0?'+':'')+dx+(dy>=0?'+':'')+dy;
  execFileSync('magick',['-size','288x288','xc:none','(',src,'-crop',clip,'+repage','-resize',Math.round(cw*scale)+'x'+Math.round(ch*scale)+'!',')','-geometry',position,'-composite',file]);
  sprites.push(file);
  const filename=n<4?'ogres/young-ogre-idle-'+(n+1)+'.png':'ogres/young-ogre-attack'+(n-3)+'.png';
  frames[filename]={frame:{x:n%3*288,y:Math.floor(n/3)*288,w:288,h:288},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:288,h:288},sourceSize:{w:288,h:288}};
  console.log(filename,'feet x/y',feet,maxY,'destination',dx,dy);
}
execFileSync('magick',['montage',...sprites,'-tile','3x3','-geometry','288x288+0+0','-background','none','-quality','92',path.join(out,'young-ogre.webp')]);
fs.writeFileSync(path.join(out,'young-ogre.json'),JSON.stringify({frames,meta:{image:'young-ogre.webp',size:{w:864,h:864},scale:'1'}},null,2)+'\n');
