import fs from 'node:fs'
import assert from 'node:assert/strict'
import ts from 'typescript'
import {chromium} from 'playwright'
const code=fs.readFileSync('app/Game.tsx','utf8').split('function ambience()')[1].split('function CheckoutReturn')[0]
const script=ts.transpile('function ambience()'+code,{target:ts.ScriptTarget.ES2020})
const browser=await chromium.launch({channel:'chrome'})
try {
 const p=await browser.newPage()
 await p.addScriptTag({content:script})
 for(const night of [false,true]){
 const result=await p.evaluate(async night=>{
  const rate=16000,seconds=10
  const audio=new OfflineAudioContext(1,rate*seconds,rate)
  window.AudioContext=function(){return audio}
  window.useWorld={getState:()=>({night,volume:.52,zone:5})}
  window.c={x:0,z:10.4}
  let seed=112
  Math.random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
  let now=0,step
  Object.defineProperty(audio,'currentTime',{get:()=>now})
  audio.resume=async()=>{}
  window.setInterval=fn=>{step=fn}
  window.ambience()
  for(now=.22;now<seconds;now+=.22)step()
  const data=(await audio.startRendering()).getChannelData(0)
  let max=0,sum=0,quiet=0
  for(let i=0;i<data.length;i+=rate/10){
   let part=0
   for(const v of data.subarray(i,i+rate/10)){max=Math.max(max,Math.abs(v));part+=v*v}
   sum+=part
   if(part<.000001)quiet++
  }
  return {max,rms:Math.sqrt(sum/data.length),quiet,samples:night?[]:Array.from(data.slice(0,rate*5),x=>Math.round(x*32767))}
 },night)
 const {samples,...stats}=result
 console.log(night?'night':'day',stats)
 assert.ok(stats.max>0&&stats.max<.06&&stats.quiet>0)
 if(!night){
 const wav=Buffer.alloc(44+samples.length*2)
 wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(16000,24);wav.writeUInt32LE(32000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(wav.length-44,40)
 samples.forEach((x,i)=>wav.writeInt16LE(x,44+i*2))
 fs.writeFileSync('test-results/ambience.wav',wav)
 }
 }
}finally{await browser.close()}
