import { NextRequest, NextResponse } from 'next/server'
import { globalSearch } from '@/lib/data/search'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('q') || ''

  if (!query || query.length < 2) {
    return NextResponse.json({
      contacts: [],
      accounts: [],
      opportunities: [],
      projects: [],
    })
  }

  try {
    const results = await globalSearch(query)
    return NextResponse.json(results)
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { error: 'Search failed' },
      { status: 500 }
    )
  }
}
