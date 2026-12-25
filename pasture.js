function petBounds(a,x=a.x,y=a.y){
  const scale=depth(y)*animalTypeScale(a.type);
  const species=petSpecies[Number(rainbowFarm)][a.type];
  const w=({elephant:91,giraffe:94,whale:76,rabbit:50,hedgehog:45,fish:53,turtle:52,otter:61})[species]||70;
  return {x,y,w:w*.52*scale+2,h:Math.min(68,w)*scale+3};
}
function gardenBounds(d){
  const ratio=({house:1,statue:2.02,bench:.77,flower:.78,garden_tree:.92,parasol:.93,fountain:1,path:.5,fence:.62,planter:1.35,bicycle:.71})[d.type]||1;
  const size=(gardenSizes[d.type]||50)*depth(d.y)*.85;
  return {x:d.x,y:d.y,w:size/2+2,h:size*ratio+(rainbowFarm&&d.type==='house'?24:0)};
}
function overlaps(b,c){
  return Math.abs(b.x-c.x)<b.w+c.w+2 && b.y+10>c.y-c.h && c.y+10>b.y-b.h;
}
function openSpot(a,x,y,others=animals){
  const b=petBounds(a,x,y);
  if(a.fish){
    if(x-b.w<POND.x||x+b.w>POND.x+POND.w||y<POND.y+27||y>POND.y+POND.h-10)return false;
  }else if(x-b.w<HOME_ZONE.x0||x+b.w>HOME_ZONE.x1||y<HOME_ZONE.y0+18||y>POND.y-18)return false;
  return !decors.some(d=>overlaps(b,gardenBounds(d))) &&
    !others.some(o=>o!==a&&overlaps(b,petBounds(o)));
}
// Preserve valid saved positions. Rehome only blocked pets, largest first.
function settlePets(priority){
  const placed=[];
  const order=[...animals].sort((a,b)=>Number(b===priority)-Number(a===priority)||petBounds(b).w-petBounds(a).w);
  for(const a of order){
    if(!openSpot(a,a.x,a.y,placed)){
      let best=Infinity,point;
      for(let y=a.fish?477:236;y<=(a.fish?545:432);y+=5){
        for(let x=490;x<855;x+=5){
          const cost=(x-a.x)**2+(y-a.y)**2;
          if(cost<best&&openSpot(a,x,y,placed)){best=cost;point={x,y};}
        }
      }
      if(point){a.x=a.tx=point.x;a.y=a.ty=point.y;a.placement=point;}
    }
    placed.push(a);
  }
}
function steerPet(a,now){
  let best=0;
  const offset=Math.random()*Math.PI*2;
  for(let i=0;i<20;i++){
    const angle=offset+i*Math.PI/10,dx=Math.cos(angle),dy=Math.sin(angle);
    let length=0;
    for(let r=3;r<=85;r+=3){
      if(!openSpot(a,a.x+r*dx,a.y+r*dy))break;
      length=r;
    }
    const score=length*(.65+Math.random()*.35);
    if(score>best){best=score;a.tx=a.x+length*dx;a.ty=a.y+length*dy;}
  }
  a.retryAt=best?0:now+300;
}


