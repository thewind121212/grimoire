// Both frames use decoded display RGBA bytes. The caller supplies matched crops.
export function compare(a,b,regions) {
  if (a.width!==b.width || a.height!==b.height) throw Error('Different framing sizes')
  const {width,height}=a
  if (![width,height].every(x=>Number.isInteger(x)&&x>0) ||
      [a,b].some(f=>f.data.length!==4*width*height)) throw Error('Expected RGBA')
  if (!Object.keys(regions).length) throw Error('Choose named crops')
  const result={}
  for (const [name,rect] of Object.entries(regions)){
    const [x,y,w,h]=rect
    if(rect.length!==4||!rect.every(Number.isInteger)||x<0||y<0||w<1||h<1||
       x+w>width||y+h>height) throw Error('Bad region '+name)
    let count=0,abs=0,delta=0,changed=0
    for(let row=y;row<y+h;row++)for(let col=x;col<x+w;col++){
      const i=4*(row*width+col)
      if(a.data[i+3]!==255||b.data[i+3]!==255)continue
      count++
      let difference=0
      for(let c=0;c<3;c++){
        const d=b.data[i+c]-a.data[i+c]
        difference+=Math.abs(d)
        delta+=d*[.2126,.7152,.0722][c]
      }
      abs+=difference
      if(difference)changed++
    }
    if(!count)throw Error('No matching opaque pixels in '+name)
    result[name]={count,changed,meanAbsoluteRGB:abs/(3*count),meanLumaDelta:delta/count}
  }
  return result
}
