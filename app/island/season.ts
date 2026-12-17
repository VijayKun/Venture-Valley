// Read once when the client-only island loads. A full navigation switches editions.
export const seasons = {
  default: { winter: false, sky: ['#65c6f9', '#d3f2ff', '#142449', '#526492'] },
  christmas: { winter: true, sky: ['#a3d1f1', '#eef4fa', '#091633', '#354d7a'] },
}
const selection = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('season')
export const season = selection === 'default' ? seasons.default : seasons.christmas
export const { winter } = season
export const treeSite = { x: -3.6, z: 5.1 }
export const fireSite = { x: 7.4, z: 15.8 }
