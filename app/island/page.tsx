"use client"
import dynamic from 'next/dynamic'
const Island=dynamic(()=>import('./Island'),{ssr:false,loading:()=> <div>Arriving on ROGOR Island…</div>})
export default Island
