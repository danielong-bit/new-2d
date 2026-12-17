// Derive in source pixel space. Transparent neighbours use the centre height
// so roof silhouettes don't acquire a false bevel from the key colour.
self.onmessage=({data:{rgba,w,h}}:MessageEvent<{rgba:Uint8ClampedArray,w:number,h:number}>)=>{
 const lum=new Int16Array(w*h)
 const normals=new Uint8Array(4*w*h), surface=new Uint8Array(2*w*h)
 for(let i=0,p=0;i<lum.length;i++,p+=4)
  lum[i]=rgba[p+3]<128?-1:(54*rgba[p]+183*rgba[p+1]+19*rgba[p+2])>>8
 for(let y=0;y<h;y++){
  const t=Math.max(0,1-(h-1-y)/(.18*h)),wet=t*t*(3-2*t)
  for(let x=0;x<w;x++){
   const i=y*w+x,c=lum[i],p=i*4
   let dx=0,dy=0
   if(c>=0&&x&&x<w-1&&y&&y<h-1){
    const a=lum[i-w-1],b=lum[i-w],d=lum[i-w+1],e=lum[i-1],f=lum[i+1]
    const g=lum[i+w-1],j=lum[i+w],k=lum[i+w+1]
    const tl=a<0?c:a,tr=d<0?c:d,bl=g<0?c:g,br=k<0?c:k
    dx=(tl+2*(e<0?c:e)+bl-tr-2*(f<0?c:f)-br)/425
    dy=(bl+2*(j<0?c:j)+br-tl-2*(b<0?c:b)-tr)/425
   }
   const inv=127/Math.sqrt(1+dx*dx+dy*dy)
   normals[p]=128+dx*inv;normals[p+1]=128+dy*inv;normals[p+2]=128+inv;normals[p+3]=255
   surface[2*i]=255-151*wet
   surface[2*i+1]=Math.max(46,211-.29*c-106*wet)
  }
 }
 postMessage({normals,surface},{transfer:[normals.buffer,surface.buffer]})
}
