const petSpecies = [
  {pig:"pig",chicken:"chicken",duck:"duck",fish:"fish",cow:"cow",pug:"shiba",sheep:"sheep",korat:"korat"},
  {pig:"peacock",chicken:"rabbit",duck:"elephant",fish:"whale",cow:"giraffe",pug:"tiger",sheep:"hedgehog",korat:"squirrel"}
];
const petPictures = new Map();
function paintAnimatedPet(ctx,type,zoo,t,phase,moving,water,reduced,accessory){
  const species=petSpecies[Number(zoo)][type];
  if(!species)return false;
  const clock=(t+phase*37)%360;
  const jumping=!reduced&&clock>245&&clock<275;
  const pose=reduced?0:jumping?3:clock>290?2:moving?(Math.floor((t+phase*9)/9)%2):0;
  const key=species+"-"+pose;
  if(!petPictures.has(key)){
    const image=new Image();
    image.src="./pet-art/"+key+".webp";
    petPictures.set(key,image);
  }
  const image=petPictures.get(key);
  if(!image.naturalWidth)return false;
  const size=({elephant:91,giraffe:94,whale:76,rabbit:50,hedgehog:45,fish:53})[species]||70;
  const height=image.height*size/image.width;
  const lift=jumping?Math.sin(Math.PI*(clock-245)/30)*(water?13:18):0;
  ctx.save();
  ctx.translate(0,-lift);
  if(!reduced&&pose!==2)ctx.rotate(Math.sin(t*.19+phase)*(water?.069:.022));
  ctx.drawImage(image,-size/2,-height+5,size,height);
  if(accessory?.group!=null){
    const key=accessory.id;
    if(!petPictures.has(key)){const art=new Image();art.src="./pet-art/"+key+".webp";petPictures.set(key,art);}
    const art=petPictures.get(key);
    const y=[.53,.92,.7,.92,.45,.04][accessory.group];
    if(art.naturalWidth)ctx.drawImage(art,accessory.group===4?-size*.32:2,-height*y-10,24,24);
  }else if(accessory){
    ctx.font="18px sans-serif";
    ctx.textAlign="center";
    ctx.fillText(accessory.emoji,8,-height*.72);
  }
  ctx.restore();
  return true;
}
