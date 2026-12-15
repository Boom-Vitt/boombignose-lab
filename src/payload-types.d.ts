export interface Model {
  id: number;
  title: string;
  /**
   * ชื่อใน URL เช่น thai-voice-v2
   */
  slug: string;
  summary: string;
  category: 'Vision' | 'Language' | 'Audio' | 'Video' | '3D' | 'Tools';
  tags?: string[] | null;
  /**
   * แสดงก่อนรายการอื่นในหน้าแรก
   */
  featured?: boolean | null;
  /**
   * ลำดับผลงานแนะนำ เลขน้อยขึ้นก่อน
   */
  order?: number | null;
  releaseDate?: string | null;
  details?: string | null;
  /**
   * แนะนำภาพแนวนอน 1600 × 900 px, JPG / PNG / WebP
   */
  cover?: (number | null) | Media;
  examples?:
    | {
        /**
         * ภาพ 16:9, เสียง MP3/WAV, วิดีโอ MP4/WebM หรือโมเดล GLB/GLTF แบบฝังไฟล์ ไม่เกิน 50 MB
         */
        asset?: (number | null) | Media;
        /**
         * ใส่ภาพต้นฉบับขนาดเดียวกับภาพผลลัพธ์เพื่อเปิดตัวเลื่อนเปรียบเทียบ
         */
        before?: (number | null) | Media;
        caption?: string | null;
        input?: string | null;
        output?: string | null;
        id?: string | null;
      }[]
    | null;
  /**
   * Hugging Face, GitHub, Google Drive หรือ Live Demo
   */
  links?:
    | {
        label: string;
        url: string;
        id?: string | null;
      }[]
    | null;
  version?: string | null;
  license?: string | null;
  baseModel?: string | null;
  trainingMethod?: string | null;
  parameters?: string | null;
  dataset?: string | null;
  benchmark?: string | null;
  updatedAt: string;
  createdAt: string;
  _status?: ('draft' | 'published') | null;
}
export interface Media {
  id: number;
  /**
   * คำอธิบายสื่อ ไม่เกิน 50 MB ต่อไฟล์ ภาพปกแนะนำ 1600 × 900 px
   */
  alt: string;
  updatedAt: string;
  createdAt: string;
  url?: string | null;
  thumbnailURL?: string | null;
  filename?: string | null;
  mimeType?: string | null;
  filesize?: number | null;
  width?: number | null;
  height?: number | null;
  focalX?: number | null;
  focalY?: number | null;
}
export interface Setting {
  id: number;
  /**
   * แนะนำ PNG พื้นโปร่งใส 256 × 256 px
   */
  logo?: (number | null) | Media;
  title?: string | null;
  accent?: string | null;
  intro?: string | null;
  about?: string | null;
  github?: string | null;
  social?:
    | {
        label: string;
        url: string;
        id?: string | null;
      }[]
    | null;
  updatedAt?: string | null;
  createdAt?: string | null;
}
