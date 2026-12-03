// Shared transparent portraits for the canvas farm and the 3D billboards.
window.rainbowPetPortrait = (() => {
  const portraits = new Map();
  const coats = {chicken:"#fff0ed",duck:"#fff9eb",fish:"#99d8f3",pig:"#d9a075",cow:"#ffdfbf",pug:"#ffab78"};
  return type => {
    if (portraits.has(type)) return portraits.get(type);
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=160;
    const c=canvas.getContext("2d"), coat=coats[type], ink="#594553";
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
        oval(ex,ey,tall?10:15,tall?27:18,dark?ink:coat,tilt,true);
        if(!dark)oval(ex,ey,5,tall?17:10,"#efabba",tilt);
      }
    }
    oval(80,112,34,23,coat,0,true);
    oval(58,131,12,7,type==="duck"?ink:coat,-.1,true);
    oval(101,131,12,7,type==="duck"?ink:coat,.1,true);
    const fur=c.createLinearGradient(0,45,0,115);
    fur.addColorStop(0,"#fff7ee");fur.addColorStop(.45,coat);fur.addColorStop(1,coat);
    oval(80,83,type==="fish"?49:42,35,fur,0,true);
    if(type==="cow")for(let i=0;i<3;i++)oval(69+i*11,53-i%2*3,9,8,"#fff6e6");
    if(type==="pug"||type==="pig")oval(80,96,20,12,"#fff1df");
    for(const side of [-1,1]){
      const ex=80+side*17;
      if(type==="duck")oval(ex,84,13,14,ink,side*.3);
      oval(ex,84,6,7,"#392e3c");oval(ex-1.8,81.5,2.4,2.4,"white");
      oval(80+side*29,94,6.8,3.6,"#f5a7b3");
    }
    oval(80,91,4,2.8,ink);
    c.beginPath();c.moveTo(72,96);c.quadraticCurveTo(76,101,80,96);
    c.quadraticCurveTo(84,101,88,96);c.strokeStyle=ink;c.lineWidth=2;c.lineCap="round";c.stroke();
    if(type==="pig"){c.fillStyle="#fff9ed";c.fillRect(78,99,5,5);}
    portraits.set(type,canvas);return canvas;
  };
})();
