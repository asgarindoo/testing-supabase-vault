// app/api/auth/login/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prisma'

export async function POST(req: Request) {
  try {
    const { tenantId } = await req.json()

    if (!tenantId) {
      return new NextResponse(JSON.stringify({ error: 'tenantId required' }), { status: 400 })
    }

    // Verify tenant exists and fetch public key
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: {
        id: true,
        name: true,
        publicKey: true,
      },
    })

    if (!tenant) {
      return new NextResponse(JSON.stringify({ error: 'Tenant not found' }), { status: 404 })
    }

    console.log('Tenant login successful:', { tenantId: tenant.id, name: tenant.name })

    // Return tenant info (token can be a simple identifier or JWT in production)
    return NextResponse.json({
      tenantId: tenant.id,
      name: tenant.name,
      publicKey: tenant.publicKey,
      token: `tenant_${tenant.id}_${Date.now()}`, // Simple token for now
    })
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error'
    console.error('Login error:', error, err)
    return new NextResponse(JSON.stringify({ error }), { status: 500 })
  }
}
