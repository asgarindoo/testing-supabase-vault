// app/api/tenants/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '../../../lib/prisma'

export async function GET() {
  try {
    const tenants = await prisma.tenant.findMany({ 
      select: { id: true, name: true, publicKey: true, createdAt: true } 
    })
    return NextResponse.json(tenants)
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error'
    return new NextResponse(JSON.stringify({ error }), { status: 500 })
  }
}
