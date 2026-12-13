// A small, deterministic pixel-art panorama drawn at 2x.
function panorama(year){
 const canvas=document.getElementById('city'),ctx=canvas.getContext('2d'),W=780,H=112;
 canvas.width=W;canvas.height=H;
 let state=221;
 function rnd(){state=state*16807%2147483647;return state/2147483647}
 const int=(a,b)=>a+Math.floor(rnd()*(b-a+1));
 function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
 function grad(y,b,colors){let g=ctx.createLinearGradient(0,y,0,b);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
 function glow(x,y,r,c){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,g)}
 box(0,0,W,H,grad(0,100,['#091633','#16386a','#376c97','#74c5c2','#82ebcb']));
 for(let i=0;i<220;i++){let x=int(0,W),y=int(0,62);box(x,y,1,1,'#bcf9fc'+['66','88','dc'][int(0,2)]);if(i%22===0){box(x-1,y,3,1,'#9bdfec99');box(x,y-1,1,3,'#acf4ffaa')}}
 const mx=469,my=35;
 glow(mx,my,56,'#65f5e852');glow(mx,my,30,'#99ffe562');
 for(let j=-16;j<=16;j++){let w=Math.round(Math.sqrt(16.4**2-j*j));box(mx-w,my+j,2*w,1,j<3?'#dbffec':'#baffdf')}
 for(let i=0;i<26;i++){
  let x=int(160,790),y=int(15,66),w=int(20,95);
  for(let j=0;j<12;j++){let a=int(-w/2,w/2),b=int(1,5);box(x+a,y-b+int(0,4),int(6,34),b,'#637fb732')}
  box(x-15,y+4,w*.8,1,'#6bbcc944')
 }
 for(let depth=0;depth<3;depth++){
  let col=['#366791','#214a75','#16355b'][depth];
  for(let x=80;x<W;){let w=int(4,16),y=int(47+depth*8,74+depth*4)+Math.round(6*Math.sin(x/21));
   box(x,y,w,102-y,col);box(x+2,y-int(1,5),w-4,8,col);box(x+2,y-9,1,10,col);
   for(let i=0;i<12;i++)box(x+int(0,w-2),y+int(1,25),1,1,rnd()>.3?'#7ad9e171':'#5a91cb88');x+=w+int(0,2)
  }
 }
 function tower(x,y,w,mode,palette=0){
  const lit=['#57f6d1','#76c3ff','#b39aff','#ffcc83'][palette],dark='#08182f',side='#10294b',ww=Math.round(w*.64);
  let h=112-y;
  box(x,y,w,h,dark);box(x,y,ww,h,grad(y,114,['#163461','#081933']));box(x,y,w,1,'#3686ad');box(x,y,1,h,'#287197');
  box(x+ww,y,1,h,'#247596');box(x+w-1,y,1,h,'#143152');
  if(mode===1||mode===3){
   box(x+2,y-3,w-5,3,side);box(x+4,y-5,w-10,3,dark);box(x+3,y-3,w-7,1,lit);
   let a=x+int(4,w-4);box(a,y-12,1,10,'#1b486a');box(a,y-13,1,1,'#fb949d');glow(a,y-13,4,'#ff416c80')
  }
  for(let j=y+3;j<H;j+=3){
   if(mode===1||mode===4){
    box(x+2,j,ww-3,1,rnd()>.6?lit+'9a':'#246796');
    box(x+ww+2,j,w-ww-3,1,'#224162')
   }else{
    for(let k=2;k<w-1;k+=3)if(rnd()>.4)box(x+k,j,mode===3?1:2,mode===3?2:1,rnd()>.65?lit:(k<ww?'#306397':'#144068'))
   }
  }
  if(mode===2||mode===4){
   box(x+1,y,1,h*.7,lit);box(x+ww-2,y,1,h*.8,lit);box(x+1,y,ww-2,1,lit);
   glow(x+ww,y+2,14,lit+'42')
  }
  if(mode===3){box(x+ww-3,y+3,4,13,dark);for(let j=0;j<4;j++)box(x+ww-2,y+4+j*3,2,2,lit)}
 }
 for(let x=145;x<790;){let w=int(10,21);tower(x,int(56,84),w,int(0,4),int(0,3));x+=w+int(0,3)}
 tower(311,50,21,4,1);tower(355,37,24,1,1);tower(383,55,22,2);tower(409,45,16,3,1);
 tower(519,39,21,2,1);tower(538,53,18,1,0);tower(573,18,29,3);tower(568,27,11,2);tower(596,31,12,4);
 box(586,1,1,13,'#4898b6');box(586,1,1,1,'#f8ffff');glow(586,1,7,'#47ffe98a');
 tower(621,48,23,0,1);tower(647,32,27,4,1);tower(687,50,30,1,0);tower(740,23,25,2,0);
 for(let x=162;x<790;){let w=int(12,32);tower(x,int(72,100),w,int(0,4),int(0,3));x+=w+int(0,6)}
 // Transit line with illuminated cars.
 for(let x=150;x<W;x++){let y=Math.floor(87+10*Math.sin(x/78+2));box(x,y,1,5,'#071428');box(x,y,1,1,'#4d98b0');box(x,y+3,1,1,'#23568b');if(x%35===0)box(x,y+4,3,27,'#050e20');if((x+year*13)%280<72){box(x,y-3,1,3,'#1c668a');box(x,y-2,1,1,x%5?'#78fff5':'#277a90')}}
 for(let x=240;x<W;){let w=int(10,42);let y=int(93,110);box(x,y,w,30,'#071326');box(x+3,y-3,w*.6,3,'#071326');for(let i=0;i<8;i++)box(x+int(0,w),y+int(1,12),2,1,rnd()<.7?'#295578':'#56d8d2');x+=w}
 for(let [x,y] of [[334,21],[503,27],[710,16]]){
  box(x-16,y,18,1,'#a3dff977');box(x,y-1,6,2,'#91f8f7');box(x+1,y-2,3,1,'#51bbda');glow(x+4,y,6,'#55fffd83')
 }
}
