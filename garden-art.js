const gardenSizes={house:110,statue:57,bench:64,flower:62,garden_tree:86,parasol:75,fountain:72,path:54,fence:58,planter:42,bicycle:63};
const gardenImages=new Map();
function gardenImage(name){
  if(!gardenImages.has(name)){
    const image=new Image();image.src="./garden-art/"+name+".webp";gardenImages.set(name,image);
  }
  return gardenImages.get(name);
}
function gardenUrl(type,zoo){return "./garden-art/"+(zoo?2:1)+"-"+type+".webp";}
function drawGardenArt(ctx,type,zoo,scale){
  if(!gardenSizes[type])return false;
  const image=gardenImage((zoo?2:1)+"-"+type);
  if(!image.naturalWidth)return false;
  const size=gardenSizes[type]*scale, height=size*image.height/image.width;
  ctx.drawImage(image,-size/2,-height+6*scale,size,height);
  return true;
}
function drawFarmer(ctx,type,color,walking,t,chopping,tool){
  const picture=gardenImage(type==="nature"?"farmer-girl":"farmer-boy");
  if(!picture.naturalWidth)return false;
  ctx.save();
  if(walking){ctx.translate(0,-Math.abs(Math.sin(t*.23))*3);ctx.rotate(Math.sin(t*.23)*.045);}
  ctx.drawImage(picture,-24,-66,48,66);
  ctx.fillStyle=color;ctx.fillRect(-8,-29,16,4);
  ctx.translate(14,-26);ctx.rotate(chopping?-1.1+Math.sin(t*.55)*.85:-.35);
  ctx.strokeStyle="#75432b";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(0,-18);ctx.stroke();
  ctx.fillStyle=tool?"#f2b744":"#b9d0df";ctx.beginPath();ctx.moveTo(-2,-19);ctx.lineTo(12,-21);ctx.lineTo(13,-10);ctx.lineTo(-2,-13);ctx.closePath();ctx.fill();
  ctx.restore();return true;
}
