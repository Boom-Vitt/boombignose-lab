import {report} from '@/lib/report'
import { works } from '@/lib/content'
import { Archive } from '@/ui/Archive'
import { notFound } from 'next/navigation'
export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>
}) {
  return { title: (await params).section === 'models' ? 'Models' : 'Projects' }
}
export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>
}) {
  const { section } = await params
  if (section !== 'models' && section !== 'projects') notFound()
  const hub=section==='models'?await report():null
  return <Archive items={await works(section)} section={section} sync={hub?{checked:hub.checked,warnings:hub.warnings}:undefined}/>
}

export function generateStaticParams(){return [{"section":"models"},{"section":"projects"}]}
