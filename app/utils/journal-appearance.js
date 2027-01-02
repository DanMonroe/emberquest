// The inventory owns equipment. These views never call equip or modify an item.
const root='/hd-armory/';
const looks=new Map([
  ['armor/furhat','fur'],['armor/hat_floppy','felt'],['armor/hat_magic','magic'],
  ['armor/iron_helmet2','steel'],['armor/steel_helmet','steel'],['dragon/head','scale'],
  ['armor/boots_simple',3],['armor/leather_boots',0],['armor/boots_reinforced',0],
  ['armor/boots_steeltoed',1],['dragon/boots',2],
  ['armor/gloves1',0],['armor/gloves2',0],['armor/gloves3',1],['dragon/gloves',2],
  ['weapons/hammer',3],['weapons/hammer2',4],
  ['armor/leather_breastplate',0],['armor/iron_breastplate',1],
  ['armor/steel_breastplate',1],['dragon/body',2],
  ['weapons/simplesword',0],['weapons/sword_jagged',0],
  ['weapons/sword4',1],['weapons/claymore',1],['weapons/katana',1],
  ['dragon/sword',1],['weapons/axe',2],['weapons/axe2',2],['weapons/battleaxe',2],
  ['armor/shield_wooden',0],['armor/iron_shield',1],['armor/steel_shield',1],
  ['armor/steel_shield_3',1],['dragon/shield',2]
]);
export function look(item){
  const cloak=item?.img?.match(/^[/]hd-armory[/]cloak([0-9])[.]webp$/);
  if(cloak)return Number(cloak[1])+1;
  return looks.get(item?.img?.match(/^[/]images[/]items[/](.+)[.]png$/)?.[1]);
}

// Journal-only fittings. The map keeps its animation indices above.
// Grip x/y in a normalized 120 square, scale and clockwise adjustment after mirroring.
const journalGrips={
  simplesword:[84,91,1.55,13], sword_jagged:[94,94,1.78,12],
  sword4:[86,94,1.85,12], claymore:[94,95,2.18,12],
  katana:[94,96,2,11], sword:[97,95,2.1,13],
  axe:[85,83,1.72,24], axe2:[85,83,1.91,24],
  battleaxe:[90,87,1.95,10], hammer:[77,84,1.66,24], hammer2:[77,84,1.95,24]
};
function key(item){return item?.img?.split('/').pop().split('.')[0];}
function art(item){
  return item?.img?.replace(/^\/images\/items\/(.+)\.png$/, '/images/items/hd/$1.webp');
}
function piece(src,x,y,width,height,options={}){
  return {src,x,y,width,height,view:'0 0 120 120',...options};
}

export function journalAppearance(items,parts,candidate=null){
  const {BODY,RIGHT_HAND,LEFT_HAND,HEAD,FEET,GLOVES}=parts;
  const slots=[BODY,RIGHT_HAND,LEFT_HAND,HEAD,FEET,GLOVES,parts.CLOAK??10,
    parts.ARMS??3,parts.RANGED??9,parts.NECK??6,parts.FINGERS??7];
  if(candidate && (candidate.locked || !slots.includes(candidate.bodypart)))return null;
  const gear=slots.map(part=>candidate?.bodypart===part?candidate:items.find(i=>i.bodypart===part));
  const [armor,blade,guard,cap,shoes,mitts,cape,arms,ranged,neck,ring]=gear;
  const robe=key(armor)?.startsWith('robe');
  const base=look(armor)??3;
  const bodySrc=i=>root+['body0','body1','body2','tunic'][i]+'.webp';
  const left=i=>[29,48,67,29][i];
  const x=[116,118,117,116][base];
  const hat=look(cap);
  const head=key(cap)==='steel_helmet'?1:(base===1?0:base);
  const center=base===0||base===1?222:202;
  const headShift=center-([222,224,204,204][head]);
  const layers=[];
  function region(i,y,height,shift=0,filter){
    layers.push({src:bodySrc(i),x:0,y,width:400,height,dx:left(i)+shift,dy:-y,filter});
  }
  region(head,0,94,headShift);
  region(base,94,326,0,key(armor)==='iron_breastplate'?'saturate(.45) brightness(.83)':null);
  layers[1].aura=neck?.enchantment||armor?.enchantment;
  const footwear={
    boots_simple:['laced',522,63],
    boots_reinforced:['buckled',430,155],
    boots_steeltoed:['greaves',427,158]
  }[key(shoes)];
  region(footwear?3:look(shoes)??base,420,180);

  const front=[],back=[];
  if(footwear){
    const [name,top,height]=footwear,src=root+name+'.webp';
    // The near boot is foreshortened. The far foot turns out and sits higher.
    const tall=height>100;
    front.push(piece(src,tall?111:117,top,tall?76:52,height,{transform:tall?'translate(95 0) skewX(-10)':null}),
      piece(src,218,top-14,76,height-2));
  }
  if(key(armor)==='iron_breastplate'){
    front.push(piece(root+'iron-cuirass.webp',157,109,110,151,{aura:layers[1].aura}));
  }
  const cloak=art(cape)||null;
  if(cloak){
    back.push(piece(cloak,36,77,324,396));
  }
  if(ranged){
    // Sling bows and launchers across the back so melee and shield remain visible.
    const [rx,ry,w,angle]={
      bow:[166,0,244,-14],bow2:[164,-4,254,-14],
      crossbow:[139,0,235,-18],boltsplitter:[130,-6,248,-18],
      enchanted_stick:[37,-25,302,9]
    }[key(ranged)]||[110,0,260,0];
    back.push(piece(art(ranged),rx,ry,w,w,{transform:'rotate('+angle+' 205 145)'}));
  }
  if(robe)front.push(piece(art(armor),89,87,223,341,{cut:'robe',aura:armor.enchantment}));
  if(cloak){
    // The yoke is drawn in front, with the neck opening below the chin.
    front.push(piece(cloak,center-101,104,189,69,{view:'25 4 70 31',cut:'mantle'}));
  }
  if(neck?.img)front.push(piece(art(neck),center-15,136,30,34));
  if(arms){
    for(const [cx,angle] of [[125,14],[280,-18]]){
      front.push(piece(art(arms),cx-20,220,40,51,{transform:'rotate('+angle+' '+cx+' 245)'}));
    }
  }
  const hand=look(mitts)??base;
  const glove={gloves1:'stitched',gloves2:'ochre',gloves3:'ivory'}[key(mitts)];
  const gloveSrc=glove?root+glove+'.webp':null;
  if(gloveSrc){
    // Draw the cuffs below weapons, then restore only the knuckles above the grip.
    front.push(piece(gloveSrc,x-17,265,34,47),
      piece(gloveSrc,-308,265,34,47,{transform:'scale(-1 1)'}));
  }else if(mitts){
    for(const [start,width] of [[95,43],[269,39]]){
      layers.push({src:bodySrc(hand),x:start,y:258,width,height:54,dx:left(hand)-start,dy:-258});
    }
  }
  const crown={
    fur:[-40,7,72,77],scale:[-36,10,63,82],felt:[-58,-17,111,89],magic:[-63,-26,110,96]
  }[hat];
  let headpiece=crown?piece(root+hat+'.webp',center+crown[0],...crown.slice(1)):null;
  if(key(cap)==='iron_helmet2')headpiece=piece(root+'iron-helm.webp',center-43,9,76,101);
  if(key(cap)==='breathing_helmet')headpiece=piece(art(cap),center-50,4,95,115);
  const fit=journalGrips[key(blade)];
  let weapon=null;
  if(fit){
    const [gx,gy,scale,angle]=fit;
    weapon=piece(art(blade),-gx,-gy,120,120,{
      aura:ring?.enchantment||blade.enchantment,
      transform:'translate('+x+' 296) rotate('+angle+') scale(-'+scale+' '+scale+')',
      fist:gloveSrc?{src:gloveSrc,x:x-13,dx:-4,dy:-19,width:34,height:47}:
        {src:bodySrc(hand),x:x-13,dx:left(hand)-x+13,dy:-284,width:300,height:600}
    });
  }
  const size={shield_wooden:132,iron_shield:154,steel_shield:170,steel_shield_3:182,
    crude_spike_shield:145,shield:182}[key(guard)];
  return {body:bodySrc(base),layers,cloak,front,back,hat:headpiece,weapon,
    ring:ring?.img?piece(art(ring),x-5,292,10,10):null,
    shield:size?piece(art(guard),289-size/2,295-size/2,size,size):null};
}
