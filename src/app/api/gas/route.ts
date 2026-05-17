// src/app/api/gas/route.ts
// Next.js API route ทำหน้าที่เป็น proxy ไปยัง GAS
// เพื่อแก้ปัญหา CORS (browser → GAS โดยตรงไม่ได้)

import { NextRequest, NextResponse } from 'next/server'

const GAS_URL = process.env.GAS_URL || process.env.NEXT_PUBLIC_GAS_URL || ''

// ── Shared helper ────────────────────────────────────────────
async function parseGasResponse(res: Response) {
  const text = await res.text()
  // GAS ที่ยังไม่ได้ตั้ง "Anyone" access จะตอบกลับเป็น HTML หน้า login
  if (text.trimStart().startsWith('<')) {
    throw new Error(
      'GAS returned HTML instead of JSON. ' +
      'Make sure the Web App is deployed with "Who has access: Anyone".'
    )
  }
  return JSON.parse(text)
}

// ── GET proxy ────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  if (!GAS_URL) {
    return NextResponse.json({ error: 'GAS_URL is not configured' }, { status: 500 })
  }

  const { searchParams } = new URL(req.url)
  const params = searchParams.toString()
  const url = params ? `${GAS_URL}?${params}` : GAS_URL

  try {
    const res = await fetch(url, { cache: 'no-store' })
    const data = await parseGasResponse(res)
    return NextResponse.json(data)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'GAS request failed' },
      { status: 500 }
    )
  }
}

// ── POST proxy ───────────────────────────────────────────────
export async function POST(req: NextRequest) {
  if (!GAS_URL) {
    return NextResponse.json({ error: 'GAS_URL is not configured' }, { status: 500 })
  }

  try {
    const body = await req.json()
    const res = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await parseGasResponse(res)
    return NextResponse.json(data)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'GAS request failed' },
      { status: 500 }
    )
  }
}
