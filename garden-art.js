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
function drawFarmer(ctx,type,color,walking,t,chopping,tool,look){
  const picture=gardenImage(type==="nature"?"farmer-girl":"farmer-boy");
  if(!look&&!picture.naturalWidth)return false;
  ctx.save();
  if(walking){ctx.translate(0,-Math.abs(Math.sin(t*.23))*3);ctx.rotate(Math.sin(t*.23)*.045);}
  if(look)paintCustomFarmer(ctx,look,color,walking?Math.sin(t*.23)*2:0);
  else{ctx.drawImage(picture,-24,-66,48,66);ctx.fillStyle=color;ctx.fillRect(-8,-29,16,4);}
  ctx.translate(14,-26);ctx.rotate(chopping?-1.1+Math.sin(t*.55)*.85:-.35);
  ctx.strokeStyle="#75432b";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(0,-18);ctx.stroke();
  ctx.fillStyle=tool?"#f2b744":"#b9d0df";ctx.beginPath();ctx.moveTo(-2,-19);ctx.lineTo(12,-21);ctx.lineTo(13,-10);ctx.lineTo(-2,-13);ctx.closePath();ctx.fill();
  ctx.restore();return true;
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
function paintCustomFarmer(c,look,shirt,step){
  const skin=farmerSkins[look.skin]||farmerSkins[0],hair=farmerColors[look.hairColor]||farmerColors[0];
  const style=look.hair??0,wear=look.wear||{};
  const item=slot=>farmerClothes[wear[slot]]?.[3];
  function oval(x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();c.stroke();}
  function box(x,y,w,h,r,fill){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();c.stroke();}
  c.strokeStyle="#563b33";c.lineWidth=1;
  for(const side of [-1,1]){
    box(side*6-3,-17+side*step,7,14,3,skin);
    box(side*6-4,-7+side*step,9,6,3,item("feet")||"#946849");
    oval(side*13,-22,4,6,item("hands")||skin);
  }
  box(-11,-34,22,21,5,item("body")||shirt||"#649cb8");
  if(wear.body){box(-6,-24,12,7,2,wear.body==="denim"?"#85a0bf":"#fff1c2");}
  if(style<=3){oval(style===2?13:0,-44,style===2?8:17,style===1?13:17,hair);}
  if(style===0)for(const side of [-1,1])for(let i=0;i<3;i++)oval(side*(13+i),-41+i*4,3.5,4,hair);
  oval(-14,-47,4,5,skin);oval(14,-47,4,5,skin);
  oval(0,-49,14,15,skin);
  c.save();c.beginPath();c.ellipse(0,-49,14,15,0,0,Math.PI*2);c.clip();
  oval(style===5?-6:0,-63,18,style===6?10:8,hair);
  if(style===4||style===6)for(let i=-2;i<=2;i++)oval(i*5,-60-(i%2)*2,4,5,hair);
  c.restore();
  for(const side of [-1,1]){
    oval(side*5,-49,1.35,2.2,"#392820");
    if(item("eyes")){c.beginPath();c.arc(side*5,-49,4,0,Math.PI*2);c.stroke();}
  }
  c.beginPath();c.arc(0,-44,3,.2,Math.PI-.2);c.stroke();
  if(item("head")){
    if(wear.head!=="visor")oval(0,-65,12,6,item("head"));
    oval(wear.head==="straw"?0:5,-61,wear.head==="straw"?18:13,3,item("head"));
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
