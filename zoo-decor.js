/* Zoo decorations share the same artwork in canvas and Three.js. */
const zooDecorImages = new Map();
function zooDecorImage(type) {
  if (zooDecorImages.has(type)) return zooDecorImages.get(type);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const c = canvas.getContext("2d");
  c.scale(2, 2);
  c.lineWidth = 2.5;
  c.lineJoin = c.lineCap = "round";
  const ink = "#573549";
  function finish(color) {
    c.fillStyle = color; c.fill();
    c.strokeStyle = ink; c.stroke();
  }
  function oval(x,y,rx,ry,color) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); finish(color);
  }
  function panel(x,y,w,h,r,color) {
    c.beginPath(); c.roundRect(x,y,w,h,r); finish(color);
  }
  c.fillStyle = "rgba(66,48,59,.19)";
  c.beginPath(); c.ellipse(64,110,49,8,0,0,Math.PI*2); c.fill();
  if (type === "house") {
    panel(29,52,69,55,12,"#ffdc88");
    panel(47,70,24,37,[12,12,2,2],"#219b94");
    oval(64,90,2,2,"#ffe777");
    oval(82,81,8,8,"#8be8ff");
    c.beginPath(); c.moveTo(8,60); c.bezierCurveTo(16,32,39,12,64,12);
    c.bezierCurveTo(93,12,112,33,120,58); c.quadraticCurveTo(102,75,65,63);
    c.quadraticCurveTo(31,74,8,60); finish("#ed414c");
    for (const [x,y,r] of [[39,42,7],[69,28,6],[89,46,9],[56,55,4]]) oval(x,y,r,r*.78,"#fff2cd");
    panel(41,104,37,6,3,"#db9660");
  } else if (type === "statue") {
    for (const x of [25,90]) {
      panel(x,45,7,64,3,"#187c80");
      panel(x+3,84,8,25,3,"#24677a");
    }
    for (const y of [44,58]) panel(16,y,96,11,4,"#ef9953");
    panel(13,75,102,12,4,"#ffbc69");
    for (const x of [16,101]) panel(x,68,11,11,4,"#249b95");
  } else if (type === "fountain") {
    oval(64,106,18,5,"#319990"); panel(61,44,6,61,2,"#e4ac5a");
    const edges=[8,32,62,94,120],colors=["#e94565","#ffbd36","#20b8ad","#677ce0"];
    colors.forEach((color,i)=>{
      c.beginPath(); c.moveTo(64,18); c.quadraticCurveTo((64+edges[i])/2,24,edges[i],57);
      c.quadraticCurveTo((edges[i]+edges[i+1])/2,69,edges[i+1],57);
      c.quadraticCurveTo((64+edges[i+1])/2,24,64,18); finish(color);
    });
    oval(64,18,4,4,"#ffdf77");
  } else if (type === "flower") {
    for (const [x,y] of [[32,62],[89,57],[62,38]]) {
      panel(x-2,y,5,102-y,2,"#368347");
      oval(x+8,y+24,9,4,"#64ba50");
      for(let i=0;i<8;i++){const a=i*Math.PI/4;oval(x+11*Math.cos(a),y+11*Math.sin(a),7,7,"#ffbf22");}
      oval(x,y,8,8,"#a65430");
    }
    panel(21,96,85,14,5,"#ce7950");
  } else {
    for(const y of [65,87]) panel(13,y,102,8,4,"#f4b649");
    for(const x of [20,59,98]){
      panel(x,49,10,60,5,"#ffe6bc");
      oval(x+5,48,12,12,"#f05288"); oval(x+4,46,5,5,"#ffa9c6");
    }
  }
  zooDecorImages.set(type,canvas);
  return canvas;
}
