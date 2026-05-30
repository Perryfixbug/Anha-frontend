import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const { secret, paths } = body as {
    secret?: string
    paths?: string[]
  }

  if (
    process.env.REVALIDATION_SECRET &&
    secret !== process.env.REVALIDATION_SECRET
  ) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  if (!Array.isArray(paths) || !paths.length) {
    return NextResponse.json({ message: 'paths is required' }, { status: 400 })
  }

  paths.forEach((path) => {
    try {
      revalidatePath(path)
    } catch (_error) {
      // ignore revalidation failures on the server route
    }
  })

  return NextResponse.json({ revalidated: true })
}
