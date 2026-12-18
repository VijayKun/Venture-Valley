import fs from 'node:fs'
import path from 'node:path'
type Note = {
  slug: string
  title: string
  date: string
  category: string
  summary: string
  photo?: 'evening' | 'village' | 'forest' | 'beach' | 'hills'
  sections: [string, string][]
}
const directory = path.join(process.cwd(), 'app', 'notes')
export const notes = fs
  .readdirSync(directory)
  .filter((file) => file.endsWith('.json'))
  .map((file): Note => {
    const slug = file.slice(0, -5)
    const n = JSON.parse(fs.readFileSync(path.join(directory, file), 'utf8'))
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
      ![n.title, n.summary, n.category].every((v) => typeof v === 'string' && v.trim()) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(n.date) ||
      new Date(n.date).toISOString().slice(0, 10) !== n.date ||
      (n.photo !== undefined && !['evening', 'village', 'forest', 'beach', 'hills'].includes(n.photo)) ||
      !Array.isArray(n.sections) ||
      !n.sections.length ||
      !n.sections.every(
        (v: unknown) =>
          Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === 'string' && x.trim()),
      )
    )
      throw Error('Invalid update ' + file)
    return { ...n, slug }
  })
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
export const displayDate = (date: string) =>
  new Date(date).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' })
