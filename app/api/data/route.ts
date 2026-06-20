import { NextResponse } from 'next/server'
import { getMembersWithDues, getAvailableYears } from '@/lib/data'

export async function GET() {
  const membersWithDues = await getMembersWithDues()
  const availableYears = await getAvailableYears()
  return NextResponse.json({ members: membersWithDues, availableYears })
}
