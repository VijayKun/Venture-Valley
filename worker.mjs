// Only public read APIs execute on the edge. Other traffic uses Static Assets.
export default {
 async fetch(request,env){
 const u=new URL(request.url)
 if(u.pathname!=='/api/world')return new Response('Not found',{status:404})
 if(request.method!=='GET')return Response.json({error:'This deployment accepts previews only.'},{status:403})
 const id=u.searchParams.get('id'),search=u.searchParams.get('q')
 const headers={'Cache-Control':'public,max-age=30'}
 if(id||search!==null){
 const i=Number(id?.split('-')[1])
 if(id&&!/^demo-(?:[0-9]|[12][0-9])$/.test(id))return new Response(null,{status:404})
 const keys=id?[Math.floor(i/6)]:[0,1,2,3,4]
 const rows=(await Promise.all(keys.map(async d=>(await (await env.ASSETS.fetch(new URL('/world/'+d+'-0.json',u))).json()).products))).flat()
 if(id)return Response.json(rows.find(p=>p.id===id),{headers})
 const q=search.slice(0,64).toLowerCase()
 return Response.json(rows.filter(p=>[p.name,p.category,p.founder].join(' ').toLowerCase().includes(q)),{headers})
 }
 return Response.json({readOnly:true,staticMode:true,total:30,revision:'1',extent:[0,0,0,0,0],owned:[]},{headers})
 }
}
