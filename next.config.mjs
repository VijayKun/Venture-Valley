export default {
  distDir: process.env.VALLEY_BUILD || ".next",
  async rewrites(){return ['privacy','terms','refunds','admin'].map(name=>({source:'/'+name,destination:'/'+name+'.html'}))},
  devIndicators: false,
  experimental: { cpus: 2 },
};
