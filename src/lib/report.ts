import type { Report } from './lab'
import feed from '../feed.json'
export async function report() {
  return feed.report as unknown as Report
}
