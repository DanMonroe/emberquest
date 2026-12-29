// Convert the generated 3x4 Wose sheet into the game's exact original
// frame names, 4x density, and original per-frame foot placement.
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const input=process.argv[2];if(!input)throw Error('Specify the Wose 3x4 artwork');
const root=path.resolve(__dirname,'../public/images'),out=path.join(root,'agents/hd'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eq-woses-'));
const run=args=>execFileSync('magick',args,{maxBuffer:25*1024*1024});
const [W,H]=run(['identify','-format','%w %h',input]).toString().split(' ').map(Number);
const names=['wose-sapling1','wose-sapling2','wose-sapling3','wose-elder1','wose-elder-attack-1','wose-elder-attack-2','wose-shaman1','wose-shaman-attack-1','wose-shaman-attack-2','wose-shaman-ranged-1','wose-shaman-ranged-2','wose-shaman-defend'];
const orig=JSON.parse(fs.readFileSync(path.join(root,'sprites/eq_sprites.json'),'utf8'));
const frames={},files=[];
const geometry=(file,cell)=>run([file,'-crop',cell,'+repage','-alpha','extract','-threshold','15%','-format','%@','info:']).toString().trim();
function box(geom){const m=geom.match(/^(\d+)x(\d+)\+(\d+)\+(\d+)$/);if(!m)throw Error('Invalid sprite bbox '+geom);return m.slice(1).map(Number)}
try{
  for(let i=0;i<names.length;i++){
    const name='woses/'+names[i]+'.png',col=i%3,row=Math.floor(i/3);
    const x=Math.floor(W*col/3),y=Math.floor(H*row/4),cw=Math.floor(W*(col+1)/3)-x,ch=Math.floor(H*(row+1)/4)-y;
    const crop=cw+'x'+ch+'+'+x+'+'+y,artGeo=geometry(input,crop),[aw,ah]=box(artGeo);
    const texture=orig.textures.find(t=>t.frames.some(f=>f.filename===name));
    const f=texture.frames.find(f=>f.filename===name).frame;
    const [ow,oh,ox,oy]=box(geometry(path.join(root,'sprites',texture.image),f.w+'x'+f.h+'+'+f.x+'+'+f.y));
    const scale=Math.min(ow*4/aw,oh*4/ah),sw=Math.round(aw*scale),sh=Math.round(ah*scale);
    const sx=Math.round(ox*4+(ow*4-sw)/2),sy=(oy+oh)*4-sh;
    const file=path.join(tmp,i+'.png');
    run(['-size','288x288','xc:none','(',input,'-crop',crop,'+repage','-crop',artGeo,'+repage','-resize',sw+'x'+sh+'!',')','-geometry','+'+sx+'+'+sy,'-compose','Over','-composite',file]);
    files.push(file);frames[name]={frame:{x:col*288,y:row*288,w:288,h:288},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:288,h:288},sourceSize:{w:288,h:288}};
  }
  run(['montage',...files,'-tile','3x4','-geometry','288x288+0+0','-background','none','-quality','92',path.join(out,'woses.webp')]);
  fs.writeFileSync(path.join(out,'woses.json'),JSON.stringify({frames,meta:{image:'woses.webp',size:{w:864,h:1152},scale:'1'}},null,2)+'\n');
}finally{fs.rmSync(tmp,{force:true,recursive:true});}
