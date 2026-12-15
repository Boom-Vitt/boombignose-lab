import { LockKeyhole, LockKeyholeOpen } from 'lucide-react'
export function AccessLabel({ tags }: { tags?: string[] | null }) {
  const weight = tags?.find((t) =>
    ['Private weights', 'Public weights', 'Gated weights', 'Unlisted'].includes(
      t,
    ),
  )
  if (!weight) return null
  const Icon = weight === 'Public weights' ? LockKeyholeOpen : LockKeyhole
  return (
    <span
      className="availability"
      title={
        weight === 'Public weights'
          ? 'เปิดให้ดาวน์โหลดจาก Hugging Face'
          : weight === 'Gated weights'
            ? 'ต้องขอสิทธิ์ที่ Hugging Face'
            : 'ยังไม่เปิดให้ดาวน์โหลด'
      }
    >
      <Icon size={13} />
      {weight}
    </span>
  )
}
