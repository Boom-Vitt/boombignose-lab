'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { isPages } from '@/lib/site'
export function Sync({
  checked,
  warnings,
}: {
  checked: string
  warnings: string[]
}) {
  const router = useRouter()
  useEffect(() => {
    if (isPages) return
    const id = setInterval(() => {
      if (!document.hidden) router.refresh()
    }, 300000)
    const back = () => {
      if (!document.hidden && Date.now() - Date.parse(checked) > 3600000)
        router.refresh()
    }
    document.addEventListener('visibilitychange', back)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', back)
    }
  }, [router, checked])
  const [stale, setStale] = useState(false)
  useEffect(() => {
    if (isPages) return
    const check = () => setStale(Date.now() - Date.parse(checked) > 75 * 60000)
    check()
    const id = setInterval(check, 60000)
    return () => clearInterval(id)
  }, [checked])
  const time = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short',
    timeZone: 'Asia/Bangkok',
  }).format(new Date(checked))
  return (
    <span
      className={stale || warnings.length ? 'sync late' : 'sync'}
      title={
        isPages
          ? 'ข้อมูลจาก Hugging Face ณ เวลาที่สร้างเว็บ'
          : stale
            ? 'ใช้ข้อมูลที่บันทึกไว้ล่าสุด'
            : warnings.length
              ? 'ข้อมูลที่รออัปเดต ' + warnings.join(', ')
              : 'ตรวจข้อมูล Hugging Face ทุกชั่วโมงตามเวลาไทย'
      }
    >
      <RefreshCw size={13} />{' '}
      {stale ? 'Last sync' : warnings.length ? 'Partial sync' : 'Hugging Face'}{' '}
      <time dateTime={checked}>{time} ICT</time>
    </span>
  )
}
