export const labUrl = 'https://huggingface.co/BoomBigNoseLab'
export const ocrSlug = 'thai-ocr-dots-mocr-lora'
export type Scores = {
  name: string
  cer: number | null
  wer: number | null
  clean: number | null
  full: number | null
  ours: boolean
}
export type Board = {
  rows: Scores[]
  bySource: { name: string; adapter: number; base: number }[]
  revision: string
}
export type HubInfo = {
  id: string
  sha: string
  lastModified: string
  downloads: number
  likes: number
  datasets: string[]
  base: string
  license: string
  task: string
  gated: boolean
}
export type Report = {
  checked: string
  board?: Board
  models: Record<string, HubInfo>
  notes: Record<string, string>
  warnings: string[]
}
