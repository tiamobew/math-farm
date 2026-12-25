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
  if(zoo&&type==="house"){
    // Complete the flat top of the cottage sprite with overlapping leaf clusters.
    ctx.save();
    ctx.translate(-size/2,-height+6*scale);
    ctx.scale(scale,scale);
    for(const [x,y,r] of [[13,2,15],[30,-6,17],[47,-2,16],[60,1,11],[8,6,10],[25,3,13],[43,3,10]]){
      const shade=ctx.createLinearGradient(x,y-r,x,y+r);
      shade.addColorStop(0,"#bed961");shade.addColorStop(.53,"#77aa48");shade.addColorStop(1,"#366e44");
      ctx.fillStyle=shade;
      for(let i=0;i<8;i++){
        const t=i*Math.PI/4;
        ctx.beginPath();ctx.arc(x+r*.61*Math.cos(t),y+r*.54*Math.sin(t),r*.47,0,Math.PI*2);ctx.fill();
      }
      ctx.beginPath();ctx.arc(x,y,r*.75,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#e0ef8388";
      for(let i=-1;i<=1;i++){
        ctx.beginPath();ctx.ellipse(x+i*4,y-r*.56+i*i,2.4,1.25,-.6,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.restore();
  }
  return true;
}
function drawFarmer(ctx,type,color,walking,t,chopping,tool,look){
  const step=walking?Math.sin(t*.23):0;
  ctx.save();
  ctx.translate(0,-Math.abs(step)*1.8);
  paintCustomFarmer(ctx,type==="nature",look||{},color,step,chopping,t,tool);
  ctx.restore();
  return true;
}
const farmerClothes={
 denim:["เอี๊ยมยีนส์","body",350,"#567aa5"],apron:["เอี๊ยมกระโปรง","body",350,"#78985a"],raincoat:["ชุดกันฝน","body",450,"#edb943"],
 straw:["หมวกฟาง","head",140,"#d8a75c"],cap:["หมวกแก๊ปเขียว","head",140,"#5b8454"],visor:["หมวกกันแดด","head",140,"#e6b751"],
 rainboots:["บูทกันฝน","feet",180,"#e3b133"],sneakers:["รองเท้าผ้าใบแดง","feet",180,"#c6504c"],gardenboots:["บูททำสวน","feet",180,"#507e51"],
 gloves:["ถุงมือ","hands",110,"#aa7747"],glasses:["แว่นกลม","eyes",150,"#584538"]
};
const farmerHair=["เปียคู่","ผมบ๊อบ","หางม้า","ผมยาวลอน","ผมชี้","ผมแสก","ผมหยิก","ผมสั้น"];
const farmerColors=["#352923","#805537","#d9ad64","#a65e35","#73a8c0","#a88aaa"];
const farmerSkins=["#ffe0c4","#efbb94","#ba7855"];
function paintCustomFarmer(c,nature,look,shirt,step,chopping,t,tool){
  const skin=farmerSkins[look.skin]||farmerSkins[0];
  const hair=farmerColors[look.hairColor]||"#513127";
  const wear=look.wear||{},item=slot=>farmerClothes[wear[slot]]?.[3];
  const outline="#593c35",top=shirt|| (nature?"#70a752":"#588fb6");
  const overalls=item("body")||(nature?"#668f59":"#557b9e");
  const shoes=item("feet")||"#8e6146";
  c.strokeStyle=outline;c.lineWidth=1.3;c.lineCap="round";c.lineJoin="round";
  function finish(fill,edge){
    c.fillStyle=fill;c.fill();
    if(edge)c.stroke();
  }
  function oval(x,y,rx,ry,fill,edge=false){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);finish(fill,edge);
  }
  function box(x,y,w,h,r,fill,edge=false){
    c.beginPath();c.roundRect(x,y,w,h,r);finish(fill,edge);
  }

  for(const side of [-1,1]){
    const stride=side*step*2.8;
    box(side*6-3,-20+stride,7,15,3,overalls,true);
    box(side*6-4,-9+stride,10,7,3,shoes,true);
    box(side*6-3,-5+stride,8,1.8,1,"#ebc29a");
    box(side*11-3.5,-34-stride*.5,7,12,3.5,top,true);
    oval(side*12,-24-stride*.5,3.8,4,item("hands")||skin,true);
  }
  box(-11,-36,22,23,8,top,true);
  box(-9,-27,18,14,5,overalls,true);
  for(const side of [-1,1]){
    box(side*6-1.5,-35,3,11,1.5,overalls,true);
    oval(side*6,-26,1,1,"#ffe0a0");
  }
  if(wear.body==="raincoat"){
    c.beginPath();c.moveTo(0,-25);c.lineTo(0,-15);c.stroke();
  }else{
    box(-4.5,-23,9,6,2,"#ffffff38");
    box(-3,-22,6,1,1,"#fff7de90");
  }

  if(nature){
    for(const side of [-1,1]){
      oval(side*16,-48,5,6,hair,true);
      oval(side*17,-42,4,5,hair,true);
      oval(side*17,-46,3.2,1.4,"#f9b681");
    }
  }
  oval(0,-52,17,17,hair,true);
  for(const side of [-1,1]){
    oval(side*15,-49,3.8,4.3,skin,true);
    oval(side*16,-49,1.5,1.8,"#da947d");
  }
  oval(0,-51,15,15,skin,true);

  c.beginPath();c.moveTo(-15,-52);c.bezierCurveTo(-19,-63,-9,-70,0,-68);
  if(nature){
    c.bezierCurveTo(13,-70,18,-61,15,-53);
    c.quadraticCurveTo(9,-56,6,-62);c.quadraticCurveTo(-2,-55,-15,-52);
  }else{
    c.bezierCurveTo(7,-72,18,-65,17,-55);
    c.quadraticCurveTo(10,-55,6,-61);c.quadraticCurveTo(0,-55,-3,-60);
    c.quadraticCurveTo(-8,-54,-15,-52);
  }
  c.closePath();finish(hair,true);
  c.save();c.strokeStyle="#fff0d442";
  c.beginPath();c.moveTo(-9,-63);c.quadraticCurveTo(-6,-66,-1,-66);c.stroke();c.restore();

  if(!item("head")){
    if(nature){
      oval(11,-59,2,4,"#acd172");
      oval(14,-60,1.5,3,"#dde794");
      oval(11,-57,1.3,1.3,"#ffe1a0");
    }else{
      box(-12,-70,24,8,4,"#e5b66b",true);
      box(-12,-65,24,2.3,1.1,"#a56b4a");
      oval(0,-63,17,2.5,"#f4d18a",true);
    }
  }else{
    if(wear.head!=="visor")box(-12,-73,24,10,5,item("head"),true);
    oval(wear.head==="straw"?0:4,-63,wear.head==="straw"?17:13,2.6,item("head"),true);
  }

  for(const side of [-1,1]){
    const x=side*5.7;
    oval(side*10,-45,3,1.8,"#ef8790");
    oval(x,-50,2.2,3.2,"#402c2a");
    oval(x-.6,-51.1,.76,.85,"#fffaf4");
    if(item("eyes")){
      c.beginPath();c.arc(x,-50,4.4,0,Math.PI*2);c.stroke();
    }
  }
  if(item("eyes")){c.beginPath();c.moveTo(-1.3,-50);c.lineTo(1.3,-50);c.stroke();}
  c.beginPath();c.moveTo(-2.8,-45);c.quadraticCurveTo(0,-41.1,2.8,-45);c.stroke();

  if(chopping){
    c.save();c.translate(13,-24);c.rotate(-.6+Math.sin(t*.42)*.75);
    box(-1,-21,3,24,1.5,"#a96f46",true);
    box(-7,-23,14,8,2,tool?"#f0bb4a":"#b8c9ce",true);
    box(4,-22,2,6,1,tool?"#ffeeb0":"#e9f5f5");
    oval(0,0,3.4,3.5,item("hands")||skin,true);
    c.restore();
  }
}
function farmerEditor(host,state,{purchase,change}){
  const selector=(field,label,list)=>`<label>${label} <select data-look="${field}">${list.map((name,i)=>`<option value="${i}">${name}</option>`).join("")}</select></label>`;
  host.innerHTML=selector("hair","ทรงผม",farmerHair)+selector("hairColor","สีผม",["ดำ","น้ำตาล","ทอง","ทองแดง","ฟ้า","ม่วง"])+selector("skin","สีผิว",["อ่อน","กลาง","เข้ม"])+
    '<div data-clothes style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:6px;margin:12px 0"></div>';
  for(const select of host.querySelectorAll("select")){
    select.value=state.look[select.dataset.look];
    select.onchange=()=>{state.look[select.dataset.look]=Number(select.value);change();};
  }
  const list=host.querySelector("[data-clothes]");
  const render=()=>{list.innerHTML=Object.entries(farmerClothes).map(([id,[name,slot,price]])=>
    `<button type="button" class="btn ghost sm" data-item="${id}">${name} · ${state.look.wear[slot]===id?"ถอด":state.owned[id]?"ใส่":price+" เหรียญ"}</button>`).join("");};
  list.onclick=async event=>{
    const button=event.target.closest("[data-item]");
    if(!button)return;
    const id=button.dataset.item,slot=farmerClothes[id][1];
    if(!state.owned[id]){button.disabled=true;try{if(!await purchase(id))return;}finally{button.disabled=false;}}
    if(state.look.wear[slot]===id)delete state.look.wear[slot];else state.look.wear[slot]=id;
    change();render();
  };
  render();
}
