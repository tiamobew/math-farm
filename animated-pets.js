function petWearSlot(id) {
  const group = /^wear-([0-5])-[0-4]$/.exec(id)?.[1];
  return ({0:"neck",1:"head",2:"eyes",3:"head",4:"back",5:"feet"})[group]
    || ({hat:"head",bow:"neck",bag:"back"})[id] || "color";
}
function petOutfit(value) {
  return typeof value==="string" && value ? {[petWearSlot(value)]:value} : value || {};
}
function equipPetItem(value,id) {
  return {...petOutfit(value),[petWearSlot(id)]:id};
}
const petSpecies = [
  {turtle:"turtle",pig:"pig",chicken:"chicken",duck:"duck",fish:"fish",cow:"cow",pug:"shiba",sheep:"sheep",korat:"korat"},
  {otter:"otter",pig:"peacock",chicken:"rabbit",duck:"elephant",fish:"whale",cow:"giraffe",pug:"tiger",sheep:"hedgehog",korat:"squirrel"}
];
const farmWidth = 900, farmHeight = 600;
const petPictures = new Map();
function petPicture(species,pose){
  const key=species+"-"+pose;
  if(!petPictures.has(key)){
    const image=new Image();
    image.src="./pet-art/"+key+".webp?v=restored-tails";
    petPictures.set(key,image);
  }
  return petPictures.get(key);
}
function paintAnimatedPet(ctx,type,zoo,t,phase,moving,water,reduced,accessory,sleeping=false){
  const species=petSpecies[Number(zoo)][type];
  if(!species)return false;
  const clock=(t+phase*37)%360;
  const jumping=!sleeping&&!reduced&&clock>245&&clock<275;
  const pose=sleeping?2:reduced?0:jumping?3:moving?(Math.floor((t+phase*9)/9)%2):0;
  const requested=petPicture(species,pose);
  const image=requested.naturalWidth?requested:petPicture(species,0);
  if(!image.naturalWidth)return false;
  const preferredWidth=({elephant:91,giraffe:94,whale:76,rabbit:50,hedgehog:45,fish:53,turtle:52,otter:61})[species]||70;
  const size=Math.min(preferredWidth,64*image.naturalWidth/image.naturalHeight);
  const height=image.naturalHeight*size/image.naturalWidth;
  const lift=jumping?Math.sin(Math.PI*(clock-245)/30)*(water?13:18):0;
  ctx.save();
  ctx.translate(0,-lift);
  if(!reduced&&pose!==2)ctx.rotate(Math.sin(t*.19+phase)*(water?.069:.022));
  ctx.imageSmoothingQuality="high";
  ctx.drawImage(image,-size/2,5-height,size,height);
  for(const item of (Array.isArray(accessory)?accessory:accessory?[accessory]:[])){
  if(item.group!=null){
    const key=item.id;
    if(!petPictures.has(key)){const art=new Image();art.src="./pet-art/"+key+".webp";petPictures.set(key,art);}
    const art=petPictures.get(key);
    const y=[.53,.92,.7,.92,.45,.04][item.group];
    if(art.naturalWidth)ctx.drawImage(art,item.group===4?-size*.32:2,-height*y-10,24,24);
  }else if(!item.color){
    ctx.font="18px sans-serif";
    ctx.textAlign="center";
    const y=({head:.93,neck:.52,back:.43})[petWearSlot(item.id)]||.72;
    ctx.fillText(item.emoji,8,-height*y);
  }
  }
  ctx.restore();
  return true;
}
