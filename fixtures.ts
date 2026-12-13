import {Product,chunkKey,categories} from './app/data'
const names =
  "Bloomly Pixelnest Sprig Quillio Honeybee Mintly Tutorly Loopdeck Flowkit Prismly Stackfox Musebox Reachly Coinleaf Studyfox Reelhub Daymark Vectra Dockwise OrbitIQ Signalbay Ledgerly Learnwell Playwave Lumino Arcadia Alpenglow Leafline Circuitry Skyfold".split(
    " ",
  );
export const demo: Product[] = names.map((name, i) => {
  const mrr = [
    48, 240, 75, 320, 180, 450, 660, 2300, 940, 3800, 1200, 4800, 5200, 13000,
    8300, 26000, 9050, 44000, 54000, 122000, 92000, 312000, 78000, 890000,1200000,1350000,2500000,3800000,4500000,6700000,
  ][i];
  return {
    name,id:"demo-"+i,chunk:chunkKey(Math.floor(i/6),0),
    mrr,
    users: Math.floor(mrr * 0.73),
    slot: i % 6,
    visits: 0,
    url: "https://example.com/?product=" + name,
    status: "Demo",
    category: categories[i % 8],
    date: new Date(Date.UTC(2026, 10, 30 - i * 9)).toISOString().slice(0, 10),
    founder:
      "Mia Leo Kai Arun Ana Noah Sara Eli June Finn".split(" ")[i % 10] +
      " " +
      "Park Roy Chen".split(" ")[i % 3],
    description: [
      "Plan your day with focused task lists.",
      "A shared canvas for design teams.",
      "Preview code changes in one click.",
      "Turn meeting notes into action items.",
      "Send newsletters your readers love.",
      "Track cash flow across accounts.",
      "Build skills with daily micro-lessons.",
      "Create and share short video loops.",
    ][i % 8],
  };
});
