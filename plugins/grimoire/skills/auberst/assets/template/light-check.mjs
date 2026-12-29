// node light-check.mjs CAMERA EXPOSURE [x,y,width,height] from a built live scene.
// Same camera and viewport. The crop is in output pixels, measured from top left.
import {mkdirSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {serve, launch} from './browser.mjs'
import {plan} from './files.mjs'

export function region(rgba, width, height, rect = [0,0,width,height]) {
  const [x,y,w,h] = rect
  if (rect.length !== 4 || ![width,height,...rect].every(Number.isSafeInteger) ||
      x < 0 || y < 0 || w < 1 || h < 1 || x+w > width || y+h > height ||
      rgba.length !== width*height*4) throw Error('Invalid screen region')
  const histogram = new Uint32Array(256)
  let total=0, nearWhite=0, nearBlack=0, channelLimit=0
  for (let j=y; j<y+h; j++) for (let i=x; i<x+w; i++) {
    const at=4*(j*width+i)
    if (rgba[at+3] !== 255) continue
    const r=rgba[at], g=rgba[at+1], b=rgba[at+2]
    histogram[Math.round(.2126*r+.7152*g+.0722*b)]++
    total++
    if (Math.min(r,g,b)>=250) nearWhite++
    if (Math.max(r,g,b)<=5) nearBlack++
    if (Math.max(r,g,b)===255) channelLimit++
  }
  if (!total) throw Error('No opaque pixels in region')
  function percentile(f) {
    let sum=0
    for (let i=0; i<256; i++) if ((sum+=histogram[i])>=total*f) return i
  }
  return {rect,total,nearWhite,nearBlack,channelLimit,p05:percentile(.05),p50:percentile(.5),p95:percentile(.95)}
}

export function views(cam, value) {
  const exposure=Number(value)
  if (!cam || !Number.isFinite(exposure) || exposure<=0) throw Error('Supply a camera ID and positive exposure')
  const base='?still&cam='+encodeURIComponent(cam)+'&fixedExposure='+exposure
  return {day:base+'&nolamp', evening:base+'&evening&nolamp', lit:base+'&evening&lamps'}
}

async function main(cam,value,crop) {
  const urls=views(cam,value)
  if (!plan().cameras.some(c=>c.id===cam)) throw Error('Unknown camera '+cam)
  const rect=crop?.split(',').map(Number)
  const viewport={width:1000,height:640}
  const dir='review/light-check'
  mkdirSync(dir,{recursive:true})
  const browser=await launch()
  let server
  try {
    server=await serve('dist-live')
    const results={}
    for (const [name,query] of Object.entries(urls)) {
      const page=await browser.newPage({viewport,deviceScaleFactor:1})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      page.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
      await page.goto(server.url+query)
      await page.waitForSelector('body[data-ready]',{state:'attached'})
      const actual=await page.evaluate(()=>document.body.dataset.fixedExposure)
      if (actual!==String(Number(value))) throw Error('Rebuild dist-live with fixed exposure support')
      const png=await page.screenshot({type:'png'})
      if (errors.length) throw Error(errors.join('\n'))
      await page.addScriptTag({content:'window.measureRegion = '+region.toString()})
      const stats=await page.evaluate(async ({base64,rect})=>{
        const bitmap=await createImageBitmap(await (await fetch('data:image/png;base64,'+base64)).blob())
        const {width,height}=bitmap
        const ctx=new OffscreenCanvas(width,height).getContext('2d')
        ctx.drawImage(bitmap,0,0)
        return window.measureRegion(ctx.getImageData(0,0,width,height).data,width,height,rect)
      },{base64:png.toString('base64'),rect})
      results[name]={query,...stats}
      writeFileSync(dir+'/'+name+'.png',png)
      await page.close()
    }
    writeFileSync(dir+'/measurements.json',JSON.stringify({viewport,results},null,2))
    console.table(results)
  } finally {
    server?.close()
    await browser.close()
  }
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url)
  await main(...process.argv.slice(2))

// One entry per frame, sampled at a consistent time step and exposure.
// Return locations for visual review. A doorway can cause a real rapid change.
export function lightTrace(samples) {
  if (!Array.isArray(samples) || samples.length<2 || !samples.every(Number.isFinite))
    throw Error('Expected at least two finite light samples')
  let low=samples[0],high=low,largestStep=0,frame=null
  for(let i=1;i<samples.length;i++){
    low=Math.min(low,samples[i])
    high=Math.max(high,samples[i])
    const step=Math.abs(samples[i]-samples[i-1])
    if(step>largestStep){ largestStep=step; frame=i }
  }
  return {low,high,largestStep,frame}
}
