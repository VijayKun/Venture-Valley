import type {MeshStandardMaterial} from 'three'
import {surfaceTile} from './Surfaces'

// Layered leaf flecks and a gradient through each crown, in the existing draw.
export function canopy(material:MeshStandardMaterial,wind:boolean){
 const before=material.onBeforeCompile
 material.customProgramCacheKey=()=>wind?'wind-leaves':'still-leaves'
 material.onBeforeCompile=(shader,renderer)=>{
  before.call(material,shader,renderer)
  shader.uniforms.leaves={value:surfaceTile()}
  const vary='varying vec3 crown; varying float isTree;\n'
  shader.vertexShader=vary+shader.vertexShader.replace('#include <project_vertex>',`
   crown=(instanceMatrix*vec4(position,1.)).xyz;
   isTree=step(1.1,length(instanceMatrix[0].xyz))*step(1.1,instanceMatrix[3].y);
   if(isTree>.5){
    float sunlit=smoothstep(-.52,.42,position.y);
    vColor.rgb*=mix(vec3(.60,.51,.76),vec3(1.16,1.13,1.02),sunlit);
   }
   #include <project_vertex>
  `)
  shader.fragmentShader=vary+'uniform sampler2D leaves;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 uvLeaf=vec2(crown.x+.49*crown.z,crown.y+.41*crown.z)/4.65;
   float tone=texture2D(leaves,uvLeaf).g;
   float fleck=smoothstep(.585,.715,tone);
   vec3 leafHue=mix(vec3(.86,1.,.29),vec3(1.,.78,.64),step(diffuseColor.g,diffuseColor.r));
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.7+tone*.66)+leafHue*fleck*.35,isTree);
  `)
 }
}
