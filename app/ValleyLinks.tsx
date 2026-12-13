export default function ValleyLinks({listing=false}:{listing?:boolean}){
  return <footer className={listing?"listingLinks":"valleyLinks"}>
      <a href="/privacy" target="_blank" rel="noopener noreferrer">{listing?"Privacy Policy":"Privacy"}</a>
      <a href="/terms" target="_blank" rel="noopener noreferrer">{listing?"Terms of Use":"Terms"}</a>
      <a href="/refunds" target="_blank" rel="noopener noreferrer">Refunds</a>
      <a href="https://x.com/V1jayy" aria-label="Follow the creator on X" target="_blank" rel="noopener noreferrer">Follow<span> the creator</span> ↗</a>
      </footer>
}
