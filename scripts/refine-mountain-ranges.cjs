// Register mountain-cluster repaintings against the pinned map-data hexes.
// Original source regions are the authoritative visual base. Only mountain
// pixels are eligible; snow, paths, camps, gateways and water stay intact.
// Usage: node scripts/refine-mountain-ranges.cjs m8 manifest.json
// Each manifest entry is a crop in the 1.25x registered mosaic:
// {key,x,y,width,height,art}; every connected mountain group must fit one crop.
// Optional EQ_TILE_DATA, EQ_REGION_SOURCE, EQ_REGION_OUTPUT, EQ_FALLBACK_OUTPUT,
// EQ_REVIEW_OUTPUT permit staged validation without altering the repository.
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('node:assert/strict');
const {execFileSync}=require('child_process');
const [mapName,manifestName]=process.argv.slice(2);
if(!['m4','m5','m8'].includes(mapName)||!manifestName)throw Error('Specify supported regional map and painting manifest');
const root=path.resolve(__dirname,'..');
const tileDir=process.env.EQ_TILE_DATA||path.join(root,'node_modules/emberquest-map-data/tiledata');
const mapRoot=path.join(root,'public/images/maps/hd');
const srcDir=process.env.EQ_REGION_SOURCE||path.join(mapRoot,'regions',mapName);
const regionOut=process.env.EQ_REGION_OUTPUT||srcDir;
const fallbackOut=process.env.EQ_FALLBACK_OUTPUT||mapRoot;
const review=process.env.EQ_REVIEW_OUTPUT||path.join(root,'docs/images',mapName+'-mountain-review.webp');
const W=3527,H=3564,S=1.25,P=n=>Math.round(n*S),PW=P(W),PH=P(H);
const bounds=(n,i)=>P(Math.floor(n*i/4));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eq-mountain-ranges-'));
const magick=(args)=>execFileSync('magick',args,{maxBuffer:100*1024*1024});
const rgb=(file,args=[])=>magick([file,...args,'+repage','-alpha','off','-depth','8','rgb:-']);
const constants=Function(fs.readFileSync(path.join(tileDir,'constants.js'),'utf8').replace(/export\s*\{\s*constants\s*\};?/, 'return constants;'))();
const map=Function('constants',fs.readFileSync(path.join(tileDir,mapName+'.js'),'utf8').replace(/^import.*\n/,'').replace('export default','return'))(constants);
const tiles=map.sceneTiles.flat(),mountains=tiles.filter(t=>/^M/.test(t.w));
const regions=JSON.parse(fs.readFileSync(manifestName,'utf8')).map(r=>({...r,art:path.resolve(path.dirname(manifestName),r.art)}));
const centers=t=>[(10+54*t.x)*S,(36+72*t.y-36*(t.x%2))*S];
function components(){
  const remaining=new Map(mountains.map(t=>[t.x+','+t.y,t])),groups=[];
  while(remaining.size){
    const [key,t]=remaining.entries().next().value;remaining.delete(key);
    const group=[t];
    for(let i=0;i<group.length;i++){
      const {x,y}=group[i],dy=x%2?-1:1;
      for(const [a,b] of [[x,y-1],[x,y+1],[x-1,y],[x+1,y],[x-1,y+dy],[x+1,y+dy]]){
        const k=a+','+b;if(remaining.has(k)){group.push(remaining.get(k));remaining.delete(k);}
      }
    }
    groups.push(group);
  }
  return groups.sort((a,b)=>b.length-a.length);
}
const groups=components(),byRegion=new Map(regions.map(r=>[r,[]]));
for(const group of groups){
  const xs=group.map(t=>centers(t)[0]),ys=group.map(t=>centers(t)[1]);
  const x0=Math.max(0,Math.floor(Math.min(...xs)-36*S)),x1=Math.min(PW,Math.ceil(Math.max(...xs)+36*S)+1);
  const y0=Math.max(0,Math.floor(Math.min(...ys)-36*S)),y1=Math.min(PH,Math.ceil(Math.max(...ys)+36*S)+1);
  const fit=regions.filter(r=>r.x<=x0&&r.y<=y0&&r.x+r.width>=x1&&r.y+r.height>=y1).sort((a,b)=>a.width*a.height-b.width*b.height);
  if(!fit.length)throw Error('No painting covers mountain group '+group[0].x+','+group[0].y);
  byRegion.get(fit[0]).push(...group);
}
function maskFor(region,list){
  const {x,y,width:w,height:h}=region,mask=new Uint8Array(w*h);
  for(const t of list){
    const [cx,cy]=centers(t);
    for(let py=Math.max(y,Math.ceil(cy-36*S));py<=Math.min(y+h-1,Math.floor(cy+36*S));py++){
      const hw=(36-Math.abs((py-cy)/S)/2)*S;
      for(let px=Math.max(x,Math.ceil(cx-hw));px<=Math.min(x+w-1,Math.floor(cx+hw));px++)mask[(py-y)*w+px-x]=1;
    }
  }
  return mask;
}
function distanceInside(mask,w,h){
  const d=new Float32Array(mask.length);for(let i=0;i<mask.length;i++)d[i]=mask[i]?100000:0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x;if(!d[i])continue;
    if(x)d[i]=Math.min(d[i],d[i-1]+1);
    if(y){d[i]=Math.min(d[i],d[i-w]+1);if(x)d[i]=Math.min(d[i],d[i-w-1]+Math.SQRT2);if(x+1<w)d[i]=Math.min(d[i],d[i-w+1]+Math.SQRT2);}
  }
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){
    const i=y*w+x;if(!d[i])continue;
    if(x+1<w)d[i]=Math.min(d[i],d[i+1]+1);
    if(y+1<h){d[i]=Math.min(d[i],d[i+w]+1);if(x)d[i]=Math.min(d[i],d[i+w-1]+Math.SQRT2);if(x+1<w)d[i]=Math.min(d[i],d[i+w+1]+Math.SQRT2);}
  }
  return d;
}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
const green=(r,g,b)=>(g-Math.max(r,b))/Math.max(1,g);
const original=Buffer.alloc(PW*PH*3),chunks=[];
for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  const key='r'+row+'c'+col,x=bounds(W,col),y=bounds(H,row),w=bounds(W,col+1)-x,h=bounds(H,row+1)-y;
  const file=path.join(srcDir,key+'.webp');
  const pixels=rgb(file);assert.equal(pixels.length,w*h*3,key+' original size');
  for(let j=0;j<h;j++)pixels.copy(original,((y+j)*PW+x)*3,j*w*3,(j+1)*w*3);
  chunks.push({key,x,y,w,h,file});
}
const complete=Buffer.from(original),eligible=new Uint8Array(PW*PH);
let modified=0;
try{
  for(const r of regions){
    const {x,y,width:w,height:h}=r,list=byRegion.get(r);
    assert.ok(x>=0&&y>=0&&x+w<=PW&&y+h<=PH&&list.length, r.key+' crop');
    const dim=magick(['identify','-format','%w %h',r.art]).toString().split(' ').map(Number);
    assert.ok(Math.abs((dim[0]/dim[1])/(w/h)-1)<.025,r.key+' aspect ratio matches registered crop');
    const painted=rgb(r.art,['-resize',w+'x'+h+'!']);
    assert.equal(painted.length,w*h*3);
    const mask=maskFor(r,list),distance=distanceInside(mask,w,h);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const q=j*w+i;if(!mask[q])continue;
      const g=(j+y)*PW+i+x,k=g*3,a=q*3;
      assert.equal(eligible[g],0,'disjoint painting group masks');eligible[g]=1;
      let alpha=smooth(distance[q]/15);
      // A generator may misplace a grass patch by a few pixels; never erase
      // a rocky mountain center with a new patch of grass.
      alpha*=1-.90*smooth((green(painted[a],painted[a+1],painted[a+2])-.07)/.15)*
        (1-smooth((green(original[k],original[k+1],original[k+2])-.04)/.15));
      for(let c=0;c<3;c++)complete[k+c]=Math.round(original[k+c]*(1-alpha)+painted[a+c]*alpha);
    }
    console.log(r.key,list.length,'mountain tiles');
  }
  for(let i=0;i<eligible.length;i++){
    const k=i*3,changed=complete[k]!==original[k]||complete[k+1]!==original[k+1]||complete[k+2]!==original[k+2];
    if(changed){assert.ok(eligible[i],'no non-mountain pixel changed before compression');modified++;}
  }
  for(const t of mountains){
    const [x,y]=centers(t),i=Math.min(PH-1,Math.max(0,Math.round(y)))*PW+Math.min(PW-1,Math.max(0,Math.round(x)));
    assert.ok(eligible[i], 'all mountain centers registered');
  }
  // The existing streamed chunks use 1.25x resolution and unchanged names.
  // Avoid reencoding unchanged chunks, which also limits the patch size.
  fs.mkdirSync(regionOut,{recursive:true}); const updated=[];
  for(const c of chunks){
    const {x,y,w,h,key}=c;let dirty=false;
    for(let j=0;j<h&&!dirty;j++)for(let i=0;i<w;i++){const q=(y+j)*PW+x+i;if(eligible[q]){dirty=true;break;}}
    if(!dirty){const dest=path.join(regionOut,key+'.webp'); if(path.resolve(dest)!==path.resolve(c.file))fs.copyFileSync(c.file,dest);continue;}
    const pixels=Buffer.alloc(w*h*3);for(let j=0;j<h;j++)complete.copy(pixels,j*w*3,((y+j)*PW+x)*3,((y+j)*PW+x+w)*3);
    const raw=path.join(tmp,'chunk.rgb');fs.writeFileSync(raw,pixels);
    magick(['-size',w+'x'+h,'-depth','8','rgb:'+raw,'-quality','90',path.join(regionOut,key+'.webp')]);
    updated.push(key);
  }
  // Fallback quadrants are registered to the same mosaic and original
  // 3527x3564 logical view, at native resolution for lower-memory devices.
  const raw=path.join(tmp,'complete.rgb');fs.writeFileSync(raw,complete);
  const native=path.join(tmp,'native.miff');
  magick(['-size',PW+'x'+PH,'-depth','8','rgb:'+raw,'-resize',W+'x'+H+'!',native]);
  fs.mkdirSync(fallbackOut,{recursive:true});
  for(const [key,x,y,w,h] of [['northwest',0,0,1763,1782],['northeast',1763,0,1764,1782],['southwest',0,1782,1763,1782],['southeast',1763,1782,1764,1782]]){
    magick([native,'-crop',w+'x'+h+'+'+x+'+'+y,'+repage','-quality','84',path.join(fallbackOut,mapName+'-'+key+'.webp')]);
  }
  fs.mkdirSync(path.dirname(review),{recursive:true});
  magick(['-size',PW+'x'+PH,'-depth','8','rgb:'+raw,'-resize','1440x1440','-quality','85',review]);
  console.log(JSON.stringify({map:mapName,tiles:tiles.length,mountainTiles:mountains.length,groupSizes:groups.map(g=>g.length),modifiedPixels:modified,updatedChunks:updated,nonMountainChangesBeforeCompression:0,preview:review},null,2));
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
