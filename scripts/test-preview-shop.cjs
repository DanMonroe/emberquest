const assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync('app/'+p+'.js','utf8');
const tour=read('utils/spawn-preview');
const {PREVIEW_HOST,isMapTour}=Function(tour.match(/const PREVIEW_HOST=.*;/)[0]+'\n'+
  tour.match(/function isMapTour[^]*?\n}/)[0]+'\nreturn {PREVIEW_HOST,isMapTour}')();
const player=read('objects/agents/player'),ui=read('components/inventory-dialog');
const fund=Function('isMapTour',player.slice(player.indexOf('    // Fund'),player.indexOf('    // Gear fitting')));
const Shop=Function('isMapTour','return class {'+
  ui.slice(ui.indexOf('  get filteredItems()'),ui.indexOf('  @action\n  pickCategory'))+
  ui.slice(ui.indexOf('  unlockItem(item)'),ui.indexOf('  @action\n  worldmap'))+'}');
Array.prototype.sortBy=function(key){return this.sort((a,b)=>a[key]-b[key])};
for(const [hostname,search,enabled] of [[PREVIEW_HOST,'?map=m2',true],
  [PREVIEW_HOST,'?map=m5&cloaks=try',true],[PREVIEW_HOST,'',false],
  ['example.org','?map=m2&cloaks=try',false]]){
  const active=()=>isMapTour({hostname,search});
  const stock=[{type:0,price:1500,requiredLevel:14},{type:0,requiredLevel:99},
    {type:0,price:100000,requiredLevel:1}];
  const hero={gold:15,level:1,ember:{inventory:{getInventoryItems:()=>stock}}};
  fund.call(hero,active);
  assert.equal(hero.gold,enabled?101500:15);
  const shop=new (Shop(active))();
  Object.assign(shop,{inventoryItems:stock,currentNavCategory:{category:0},game:{gameManager:{player:hero}},
    selectItem(){},inventory:{buyInventory(item){hero.gold-=item.price}}});
  const items=shop.filteredItems;
  assert.equal(stock[0].locked,!enabled);
  for(const item of items){
    shop.unlockItem(item);
    assert(!item.owned);
    shop.unlockItem(item);
    assert.equal(!!item.owned,enabled && !!item.price);
  }
  assert.equal(hero.gold,enabled?0:15);
  assert.equal(hero.level,1);
}
console.log('Preview shop funding, level gates, purchases, loot exclusions and save-route isolation passed');
