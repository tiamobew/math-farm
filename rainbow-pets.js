// Shared transparent portraits for the canvas farm and the 3D billboards.
window.rainbowPetPortrait = (() => {
  const portraits = new Map();
  const coats = {chicken:"#ffc6ce",duck:"#fff8e7",fish:"#49bee9",pig:"#fff1df",cow:"#ffc34e",pug:"#ff983d"};
  return (type,tint) => {
    const key=type+(tint||"");
    if (portraits.has(key)) return portraits.get(key);
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=160;
    const c=canvas.getContext("2d"), coat=tint||(type==="duck"?"#92a7c9":(coats[type]||"#93a5bd")), ink="#463540";
    function oval(x,y,w,h,fill,rotation=0,outline=false){
      c.beginPath();c.ellipse(x,y,w,h,rotation,0,Math.PI*2);c.fillStyle=fill;c.fill();
      if(outline){c.strokeStyle=ink;c.lineWidth=2.8;c.stroke();}
    }
    if(type==="fish"){
      oval(130,92,17,9,coat,-.8,true);oval(141,101,13,7,coat,.3,true);
      oval(72,38,5,10,"#a5e4f8",-.5);oval(84,33,4,7,"#a5e4f8",.4);
    }else{
      const tall=type==="chicken"||type==="cow", dark=type==="duck";
      for(const side of [-1,1]){
        const ex=80+side*(tall?20:33), ey=tall?40:59, tilt=side*(tall?.19:.48);
        oval(ex,dark?78:ey,dark?27:tall?10:15,dark?31:tall?27:18,coat,tilt,true);
        if(!dark)oval(ex,ey,5,tall?17:10,"#efabba",tilt);
      }
    }
    oval(80,112,34,23,coat,0,true);
    if(type!=="fish")for(const side of [-1,1]){
      const px=80+side*22, paw=type==="duck"?ink:coat;
      oval(px,129,10,14,paw,side*.13,true);
      oval(px+side*3,141,15,10,paw,side*.13,true);
      oval(px+side*3,143,7,4,"#f594ab");
      for(const dx of [-5,0,5])oval(px+side*3+dx,137,1.8,2,"#ffcbd1");
    }
    const fur=c.createLinearGradient(0,45,0,115);
    fur.addColorStop(0,"#fff7ee");fur.addColorStop(.45,coat);fur.addColorStop(1,coat);
    oval(80,83,type==="fish"?49:42,35,fur,0,true);
    if(type==="cow")for(let i=0;i<3;i++)oval(69+i*11,53-i%2*3,9,8,"#fff6e6");
    if(type==="pug"||type==="pig")oval(80,96,20,12,"#fff1df");
    for(const side of [-1,1]){
      const ex=80+side*17;
      oval(ex,84,6,7,"#392e3c");oval(ex-1.8,81.5,2.4,2.4,"white");
      oval(80+side*29,94,6.8,3.6,"#f5a7b3");
    }
    oval(80,91,4,2.8,ink);
    if(type==="duck")oval(81,104,8,19,coat,-.12,true);
    c.beginPath();c.moveTo(72,96);c.quadraticCurveTo(76,101,80,96);
    c.quadraticCurveTo(84,101,88,96);c.strokeStyle=ink;c.lineWidth=2;c.lineCap="round";c.stroke();
    if(type==="pig"||type==="pug"){
      for(const side of [-1,1])for(let i=0;i<2;i++)oval(80+side*(31-i*3),70+i*8,6,1.9,ink,-side*.34);
      for(let i=-1;i<=1;i++)oval(80+i*9,59,2.2,6-i*i,ink,i*.24);
    }
    if(type==="cow"){
      for(const side of [-1,1]){oval(80+side*11,47,3,8,"#b47a4d");oval(80+side*11,39,4,4,"#916044");oval(80+side*30,72,5,4,"#cb985d");}
    }
    portraits.set(key,canvas);return canvas;
  };
})();
