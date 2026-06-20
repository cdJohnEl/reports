import { NextRequest, NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'
import { getMonthlyDues, createOrUpdateDues, deleteDues } from '@/lib/data'

export async function GET(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const memberId = searchParams.get('memberId')
  const year = searchParams.get('year')

  const dues = await getMonthlyDues(
    memberId || undefined,
    year ? parseInt(year) : undefined
  )

  return NextResponse.json(dues)
}

export async function POST(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { memberId, year, months } = await request.json()

    if (!memberId || !year) {
      return NextResponse.json(
        { error: 'Member ID and year are required' },
        { status: 400 }
      )
    }

    const dues = await createOrUpdateDues(memberId, year, months || {})
    return NextResponse.json(dues)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update dues' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Dues ID is required' },
        { status: 400 }
      )
    }

    const success = await deleteDues(id)

    if (!success) {
      return NextResponse.json({ error: 'Dues not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete dues' },
      { status: 500 }
    )
  }
}
