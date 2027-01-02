// This duel owns its clock and health. Never write to saved player attributes.
export function crystalDuel(profile) {
  return {profile,rooted:0,frozen:0,hp:profile?.hp ?? (profile?.stages?45:120), hearts:4, phase:'ready', age:0, cooldown:0, flash:0,
    hurt:0, shot:null, target:null, volley:true, enraged:false};
}

export function strike(d,range) {
  if(['ready','rise','won','lost'].includes(d.phase) || d.frozen>0 || d.cooldown>0 || range>315)return;
  const melee=range<=98;
  d.cooldown=melee?720:960;
  d.shot={age:0,duration:melee?170:380,melee};
}

export function advanceDuel(d,delta,player,home,visible=false) {
  if(d.phase==='ready'){
    // Use world coordinates so camera zoom never changes the trigger.
    if(visible && Math.hypot(player.x-home.x,player.y-home.y)<=140){
      d.phase='rise';
      d.age=0;
    }
    return;
  }
  d.rooted=Math.max(0,d.rooted-delta);
  d.frozen=Math.max(0,d.frozen-delta);
  d.age+=delta;
  d.flash=Math.max(0,d.flash-delta);
  d.hurt=Math.max(0,d.hurt-delta);
  d.cooldown=Math.max(0,d.cooldown-delta);
  if(['won','lost'].includes(d.phase))return;
  function enter(phase){
    d.phase=phase;
    d.age=0;
  }
  if(d.shot){
    d.shot.age+=delta;
    if(d.shot.age>=d.shot.duration){
      d.hp=Math.max(0,d.hp-(d.shot.melee?18:9));
      d.shot=null;
      d.flash=150;
      if(!d.hp)return enter('won');
    }
  }
  if(d.phase==='warn' && d.profile?.kind==='wisp' && d.age<d.windup*.45){
    d.target={x:player.x,y:player.y};
  }
  if(d.phase==='rise' && d.age>=1500)enter('rest');
  if(d.phase==='rest' && d.age>=1100){
    d.enraged=d.hp<=(d.profile?.hp ?? (d.profile?.stages?45:120))/2;
    d.target={x:player.x,y:player.y};
    const slot=d.volley?0:1;
    d.windup=d.profile?.windups ? d.profile.windups[slot]*(d.enraged ? .75:1) : (d.enraged?1200:1750);
    d.innerRadius=d.profile?.kind==='morel' && !d.volley ? 32 : 0;
    d.radius=d.profile?.radii?.[slot] ?? (d.volley?47:77);
    enter('warn');
  }else if(d.phase==='warn' && d.age>=d.windup){
    const distance=Math.hypot(player.x-d.target.x,player.y-d.target.y);
    d.hit=distance>=(d.innerRadius || 0) && distance<d.radius;
    if(d.hit){
      d.hearts--;
      d.hurt=460;
      if(d.hearts && !d.volley && d.profile?.kind==='rootwarden')d.rooted=1250;
      if(d.hearts && d.profile?.kind==='frost-boss')d.frozen=d.volley?950:1450;
      if(!d.hearts){
        d.shot=null;
        return enter('lost');
      }
    }
    enter('impact');
  }else if(d.phase==='impact' && d.age>=850){
    d.volley=!d.volley;
    enter('rest');
  }
}
