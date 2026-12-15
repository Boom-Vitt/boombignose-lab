import type { Model, Setting } from '@/payload-types'
import type { Section } from './categories'
import feed from '../feed.json'
export async function settings() {
  return feed.settings as unknown as Setting
}
export async function works(section: Section) {
  return feed[section] as unknown as Model[]
}
export async function getWork(
  section: Section,
  slug: string,
  _preview?: string,
) {
  return (await works(section)).find((row) => row.slug === slug)
}
