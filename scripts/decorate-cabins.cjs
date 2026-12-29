// Composite transparent, generated prop art into the registered cabin maps.
// Run once on clean registered textures: node scripts/decorate-cabins.cjs atlas.png
// Each object sits on one logical hex (same coordinates in cabin-art.js).
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const atlas=process.argv[2];
if(!atlas)throw Error('Provide the transparent four-object furniture atlas.');
const magick=args=>execFileSync('magick',args,{maxBuffer:25*1024*1024});
const root=path.resolve(__dirname,'../public/images/maps/hd'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eq-cabin-props-'));
const dims=magick(['identify','-format','%w %h',atlas]).toString().split(' ').map(Number);
const [w,h]=dims, splitX=Math.round(w*.535),splitY=Math.round(h*.565);
const regions={bed:[0,0,splitX,splitY],bookcase:[splitX,0,w-splitX,splitY],bench:[0,splitY,splitX,h-splitY],barrels:[splitX,splitY,w-splitX,h-splitY]};
for(const [name,[x,y,cw,ch]] of Object.entries(regions)){
  magick([atlas,'-crop',cw+'x'+ch+'+'+x+'+'+y,'+repage','-trim','+repage',path.join(tmp,name+'.png')]);
}
const placements={
  'm4-cabin':[
    ['bookcase',5,5,51,80],['bed',12,9,65,68],['bench',15,10,59,44]
  ],
  'm8-cabin':[
    ['barrels',7,4,60,53],['bench',22,4,60,44],['barrels',18,11,57,51]
  ]
};
for(const [map,props] of Object.entries(placements)){
  const output=path.join(root,map+'.webp');
  let src=output;
  for(const [name,x,y,width,height] of props){
    const sprite=path.join(tmp,name+'.png'),scaled=path.join(tmp,'scaled.png');
    magick([sprite,'-resize',Math.round(width*1.25)+'x'+Math.round(height*1.25),scaled]);
    const [sw,sh]=magick(['identify','-format','%w %h',scaled]).toString().split(' ').map(Number);
    const cx=(10+54*x)*1.25, cy=(36+72*y-36*(x%2))*1.25;
    const px=Math.round(cx-sw/2), py=Math.round(cy+12*1.25-sh);
    const next=path.join(tmp,map+'-'+x+'-'+y+'.png');
    magick([src,scaled,'-geometry','+'+px+'+'+py,'-composite',next]);
    src=next;
  }
  magick([src,'-quality','88',output]);
  console.log(map,props.map(([n,x,y])=>n+' ('+x+','+y+')').join(', '));
}
fs.rmSync(tmp,{recursive:true,force:true});
