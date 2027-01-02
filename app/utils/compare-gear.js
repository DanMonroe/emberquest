// Compare one real slot. Cosmetic pins never affect the numbers.
export function compareGear(candidate,worn,fists,{INVENTORY:I,BASE_ATTACK_TIMEOUT}){
  if(!candidate || candidate.bodypart==null || candidate.equipped || candidate.showEquipButton===false)return null;
  const slot=candidate.bodypart,B=I.BODYPART;
  const other=worn.filter(i=>i.bodypart!==slot);
  const old=worn.find(i=>i.bodypart===slot)||(slot===B.RIGHT_HAND?fists:null);
  const rows=[];
  function change(label,before,after,unit='',lower=false){
    const delta=Number((after-before).toFixed(2));
    if(!delta)return;
    rows.push({label,value:(delta>0?'+':'')+delta+unit,better:lower?delta<0:delta>0});
  }
  const sum=(list,type)=>(list||[]).reduce((n,s)=>n+(s.type===type?s.value:0),0);
  const stat=(item,key)=>sum(item?.stats,I.STATS[key]);
  for(const [key,label] of Object.entries({
    DAMAGE:'Melee damage',RANGEDDAMAGE:'Ranged damage',HEALTH:'Health',MOVESPEED:'Movement',
    HEALINGSPEEDADJ:'Healing speed',HEALINGPOWERADJ:'Healing power',
    ENERGIZESPEEDADJ:'Rest speed',ENERGIZEPOWERADJ:'Rest power'
  })){
    const scale=key.endsWith('ADJ')||key==='MOVESPEED'?100:1;
    change(label,stat(old,key)*scale,stat(candidate,key)*scale,scale===100?'%':'');
  }
  if(slot===B.RIGHT_HAND || slot===B.RANGED){
    change('Power cost',old?.powerUse??0,candidate.powerUse??0,'',true);
    if(old){
      change('Attack delay',old.attackSpeed??BASE_ATTACK_TIMEOUT,candidate.attackSpeed??BASE_ATTACK_TIMEOUT,' ms',true);
      change('Accuracy',old.accuracy||5,candidate.accuracy||5,' pts');
    }
  }
  for(const [key,type] of Object.entries(I.RESISTANCE)){
    const base=other.reduce((n,i)=>n+sum(i.resistance,type),0);
    const total=i=>Math.min(100,base+sum(i?.resistance,type));
    change(key[0]+key.slice(1).toLowerCase()+' resistance',total(old),total(candidate),' pts');
  }
  const trait=i=>({ranger:'shorter pursuit',tide:'ship protection',shadow:'evasion',phoenix:'revival'})[i?.cloakKey];
  if(trait(old))rows.push({label:trait(old),value:'Lose',better:false});
  if(trait(candidate))rows.push({label:trait(candidate),value:'Gain',better:true});
  return {name:old?.name||'Empty slot',rows};
}
