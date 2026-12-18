import {climate} from './island/sky'
import * as T from 'three'
import {useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {useWorld,control} from './data'

// One lighting clock for all windows. Vertex colors encode occupied rooms.
export const dusk={value:0}
export const windows=new T.MeshStandardMaterial({vertexColors:true,roughness:.32})
windows.onBeforeCompile=s=>{
 s.uniforms.dusk=dusk
 s.fragmentShader='uniform float dusk;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 vec3 occupied=vColor.rgb;
 diffuseColor.rgb=mix(vec3(.105,.285,.38),vec3(.027,.065,.14),dusk);
 `).replace('#include <emissivemap_fragment>',`
 totalEmissiveRadiance=occupied*.94*smoothstep(.12,.94,dusk);
 `)
}
import {season,winter} from './island/season'
const palette=[...season.sky,'#fff2de','#aac9ff','#fff1d5','#adc8ff','#e59578','#ffcf98','#ffdfba','#7894c0'].map(v=>new T.Color(v))
export function Atmosphere(){
 const main=useRef<T.DirectionalLight|null>(null)
 const hemi=useRef<T.HemisphereLight>(null!)
 const [top,bottom]=useMemo(()=>[new T.Color(),new T.Color()],[])
 const previous=useRef(-1)
 useFrame(({scene,gl},delta)=>{
 const {quality,minutes:m}=useWorld.getState()
 const target=m<720?1-T.MathUtils.smoothstep(m,300,420):T.MathUtils.smoothstep(m,1020,1140)
 const n=dusk.value=previous.current<0?target:T.MathUtils.damp(dusk.value,target,2.45,Math.min(.1,delta))
 const sunset=4*n*(1-n)
 const fog=scene.fog as T.Fog
 const [sky,horizon,dark,blue,day,moon,gold,ice,rose,apricot,soil,bounce]=palette
 const sun=main.current??(main.current=scene.getObjectByName('mainSun') as T.DirectionalLight)
 if(sun){sun.intensity=winter?1.63-1.21*n:2.1-1.57*n;sun.color.copy(gold).lerp(ice,n).lerp(apricot,sunset*.8)}
 if(sun)sun.intensity*=1-.19*climate.fog-.08*climate.snow
 const light=hemi.current
 light.intensity=winter?1.51-.62*n:1.62-.6*n
 light.color.copy(day).lerp(moon,n)
 if(winter)light.color.lerp(blue,n*.31)
 light.groundColor.copy(soil).lerp(bounce,n)
 top.copy(sky).lerp(dark,n).lerp(rose,sunset*.54)
 bottom.copy(horizon).lerp(blue,n).lerp(apricot,sunset*.95)
 fog.color.copy(bottom)
 fog.far=Math.max(control.zoom*2.5,quality==='Low'?105:winter?156:quality==='High'?235:175)
 fog.far*=1-.55*climate.fog-.09*climate.snow
 if(Math.abs(previous.current-n)>.001){
 gl.domElement.style.background='linear-gradient('+top.getStyle()+','+bottom.getStyle()+' 58%)'
 previous.current=n
 }
 })
 return <><fog attach="fog" args={['#c1e5f2',25,175]}/><hemisphereLight ref={hemi}/></>
}