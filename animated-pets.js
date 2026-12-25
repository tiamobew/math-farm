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
const petTestParams=new URLSearchParams(location.search);
const petTestCacheKey=petTestParams.get("farmTiming")==="cold" ? petTestParams.get("petSample") : null;
// Small first pose embedded so the turtle can appear without a separate image request.
const turtleFirstFrame="data:image/webp;base64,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";
function petPicture(species,pose,priority="auto"){
  const key=species+"-"+pose;
  if(!petPictures.has(key)){
    const image=new Image();
    image.decoding="async";
    image.fetchPriority=priority;
    image.addEventListener("load",()=>{image.petLoadedAt=performance.now();},{once:true});
    const original=petTestCacheKey&&petTestParams.get("petAsset")==="original";
    image.src=key==="turtle-0"&&!original?turtleFirstFrame:
      "./pet-art/"+key+".webp?v=restored-tails"+(petTestCacheKey?"&sample="+encodeURIComponent(petTestCacheKey):"");
    petPictures.set(key,image);
  }
  return petPictures.get(key);
}
function preloadOwnedPets(owned,zoo){
  const speciesByType=petSpecies[Number(zoo)];
  const species=Object.keys(owned).filter(type=>owned[type]>0).map(type=>speciesByType[type]).filter(Boolean);
  const original=petTestCacheKey&&petTestParams.get("petAsset")==="original";
  for(const name of species){
    const first=petPicture(name,0,"high");
    const loadRemaining=()=>{
      petPicture(name,1,"low");
      petPicture(name,2,"low");
      petPicture(name,3,"low");
    };
    if(original||first.complete)loadRemaining();
    else{
      first.addEventListener("load",loadRemaining,{once:true});
      first.addEventListener("error",loadRemaining,{once:true});
    }
  }
}
// Per-pose anchors in percent: eye, back, and when visible, feet.
const petFit = {
  chicken:{crown:19, poses:[[70,26,36,49,58,84],[70,27,37,51,58,84],[20,53,57,69,42,91],[62,27,35,51,58,82]]},
  cow:{crown:21, poses:[[75,30,42,51,53,86],[73,30,40,52,56,87],[25,68,64,69,46,87],[69,33,41,60,49,82]]},
  duck:{crown:17, poses:[[64,35,36,64,52,91],[63,36,35,64,58,89],[20,75,64,81,53,91],[63,22,40,48,61,76]]},
  elephant:{crown:21, poses:[[52,50,29,63,45,93],[58,49,28,65,52,92],[22,77,68,76,51,92],[51,30,36,56,48,91]]},
  fish:{crown:24, poses:[[72,57,48,59],[73,56,46,60],[70,66,43,64],[65,23,49,47]]},
  giraffe:{crown:18, poses:[[72,22,40,66,54,93],[72,23,39,67,55,93],[36,80,70,76,47,93],[65,25,38,70,54,83]]},
  hedgehog:{crown:16, poses:[[75,56,39,52,50,82],[75,57,36,54,51,85],[43,72,55,52,43,88],[48,39,55,53,51,56]]},
  korat:{crown:18, poses:[[63,53,46,67,59,92],[73,62,40,67,58,92],[29,79,65,68,38,93],[76,62,43,66,58,86]]},
  otter:{crown:14, poses:[[63,24,47,53],[77,66,47,73],[24,65,62,68],[80,53,49,63]]},
  peacock:{crown:14, poses:[[59,38,40,59,49,91],[70,36,55,66,58,91],[20,67,51,80,32,91],[64,42,42,53,57,90]]},
  pig:{crown:22, poses:[[72,39,39,48,55,89],[72,39,35,51,52,89],[33,71,67,62,44,90],[68,34,42,57,54,82]]},
  rabbit:{crown:20, poses:[[53,35,38,62,53,92],[70,53,38,64,61,89],[29,79,61,75,40,91],[65,47,43,68,56,83]]},
  sheep:{crown:18, poses:[[71,41,38,50,52,88],[70,42,40,50,53,87],[28,82,62,67,45,92],[69,45,39,57,56,85]]},
  shiba:{crown:21, poses:[[65,29,36,54,49,91],[72,32,41,57,49,92],[66,70,36,64,57,92],[70,37,43,61,57,83]]},
  squirrel:{crown:15, poses:[[64,36,48,64,58,89],[78,52,48,65,59,91],[39,62,62,61,48,91],[78,52,52,63,63,83]]},
  tiger:{crown:23, poses:[[64,39,37,56,54,91],[75,44,48,59,56,93],[69,66,38,61,58,91],[72,42,43,61,59,83]]},
  turtle:{crown:16, poses:[[78,26,42,54],[82,38,46,59],[28,71,54,58],[76,32,42,57]]},
  whale:{crown:23, poses:[[67,66,42,67],[68,67,42,68],[33,72,59,66],[67,60,44,65]]}
};
const petTints = new WeakMap();
function coloredPet(image,color){
  if(!color)return image;
  if(!petTints.has(image))petTints.set(image,new Map());
  const cache=petTints.get(image);
  if(cache.has(color))return cache.get(color);

  const canvas=document.createElement("canvas");
  canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(image,0,0);
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
  const rgb=[1,3,5].map(start=>parseInt(color.slice(start,start+2),16));
  const targetLight=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
  for(let i=0;i<pixels.data.length;i+=4){
    const data=pixels.data;
    if(!data[i+3])continue;
    const light=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2];
    const amount=.87*Math.min(1,Math.max(0,(light-42)/48),Math.max(0,(255-light)/9));
    for(let channel=0;channel<3;channel++){
      const shade=Math.max(0,Math.min(255,rgb[channel]+(light-150)*.82+(150-targetLight)*.35));
      data[i+channel]=data[i+channel]*(1-amount)+shade*amount;
    }
  }
  ctx.putImageData(pixels,0,0);
  cache.set(color,canvas);
  return canvas;
}
function petAccessoryPicture(item){
  if(item.group==null)return null;
  if(!petPictures.has(item.id)){
    const image=new Image();image.src="./pet-art/"+item.id+".webp";petPictures.set(item.id,image);
  }
  return petPictures.get(item.id);
}
function petPreviewReady(type,zoo,outfit){
  const species=petSpecies[Number(zoo)][type];
  const images=[species&&petPicture(species,0),...outfit.map(petAccessoryPicture)].filter(Boolean);
  return Promise.allSettled(images.map(image=>image.decode()));
}
const accessoryBounds = new WeakMap();
function visibleAccessoryBounds(image){
  if(accessoryBounds.has(image))return accessoryBounds.get(image);
  const canvas=document.createElement("canvas");
  const width=canvas.width=image.naturalWidth,height=canvas.height=image.naturalHeight;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(image,0,0);
  const pixels=ctx.getImageData(0,0,width,height).data;
  let left=width,top=height,right=0,bottom=0;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    if(pixels[(y*width+x)*4+3]<24)continue;
    left=Math.min(left,x);top=Math.min(top,y);
    right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);
  }
  const bounds=right>left?[left,top,right-left,bottom-top]:[0,0,width,height];
  accessoryBounds.set(image,bounds);
  return bounds;
}
function drawFittedAccessory(ctx,item,fit,pose,width,height,water){
  const slot=petWearSlot(item.id);
  const [eyeX,eyeY,backX,backY,feetX,feetY]=fit.poses[pose];
  const placements={
    head:[eyeX,eyeY-fit.crown+4,Math.min(19,width*.42)],
    eyes:[eyeX,eyeY,Math.min(16,width*.32)],
    neck:[eyeX+(backX-eyeX)*.32,eyeY+17,Math.min(13,width*.28)],
    back:[backX,backY,Math.min(15,width*.33)],
    feet:[feetX,feetY,Math.min(15,width*.31)]
  };
  const anchor=placements[slot];
  if(!anchor||(slot==="feet"&&(water||feetX==null)))return;
  const [x,y,breadth]=anchor;
  const px=width*(x/100-.5),py=5-height+height*y/100;
  const art=petAccessoryPicture(item);
  if(art?.naturalWidth){
    const [sx,sy,sw,sh]=visibleAccessoryBounds(art);
    const maxHeight=slot==="head"?15:slot==="feet"?9:13;
    const scale=Math.min(breadth/sw,maxHeight/sh);
    const wide=sw*scale,tall=sh*scale;
    const offset=slot==="head"?.94:slot==="feet"?.55:.5;
    ctx.drawImage(art,sx,sy,sw,sh,px-wide/2,py-tall*offset,wide,tall);
  }else if(item.group==null){
    ctx.font=breadth+"px sans-serif";
    ctx.textAlign="center";
    ctx.textBaseline=slot==="head"?"alphabetic":"middle";
    ctx.fillText(item.emoji,px,py);
  }
}
function paintAnimatedPet(ctx,type,zoo,t,phase,moving,water,reduced,accessory,sleeping=false,pet=null){
  const species=petSpecies[Number(zoo)][type];
  if(!species)return false;
  const clock=(t+phase*37)%360;
  const jumping=!sleeping&&!reduced&&clock>245&&clock<275;
  const pose=sleeping?2:reduced?0:jumping?3:moving?(Math.floor((t+phase*9)/9)%2):0;
  const requested=petPicture(species,pose);
  const loadedPose=requested.naturalWidth?pose:0;
  const image=loadedPose===pose?requested:petPicture(species,0);
  if(!image.naturalWidth)return false;
  const preferredWidth=({elephant:91,giraffe:94,whale:76,rabbit:50,hedgehog:45,fish:53,turtle:52,otter:61})[species]||70;
  const size=Math.min(preferredWidth,64*image.naturalWidth/image.naturalHeight);
  const height=image.naturalHeight*size/image.naturalWidth;
  let lift=jumping?Math.sin(Math.PI*(clock-245)/30)*(water?13:18):0;
  ctx.save();
  if(lift&&pet){const b=petBounds(pet);for(const c of [...animals.filter(o=>o!==pet).map(o=>petBounds(o)),...decors.map(gardenBounds)]){if(Math.abs(b.x-c.x)<b.w+c.w+2&&c.y<b.y)lift=Math.min(lift,Math.max(0,(b.y-b.h-c.y-10)/(depth(pet.y)*animalTypeScale(type))));}}
  ctx.translate(0,-lift);
  if(!reduced&&pose!==2)ctx.rotate(Math.sin(t*.19+phase)*(water?.069:.022));
  ctx.imageSmoothingQuality="high";
  const outfit=Array.isArray(accessory)?accessory:accessory?[accessory]:[];
  const tint=outfit.find(item=>item.color)?.color;
  ctx.drawImage(coloredPet(image,tint),-size/2,5-height,size,height);
  for(const slot of ["back","feet","neck","eyes","head"]){
    const item=outfit.find(piece=>petWearSlot(piece.id)===slot);
    if(item)drawFittedAccessory(ctx,item,petFit[species],loadedPose,size,height,water);
  }
  ctx.restore();
  return true;
}
