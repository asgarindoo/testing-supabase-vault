// app/api/register/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { supabase } from '@/lib/supabase'
import { generateTenantKeys } from '@/lib/crypto'

async function insertVaultSecrets(
  secrets: { name: string; description?: string; secret: string }[]
) {
  for (const s of secrets) {
    const { error } = await supabase.rpc('insert_secret', {
      name: s.name,
      secret: s.secret,
      description: s.description ?? null,
    })

    if (error) {
      console.error("RPC insert secret error:", error)
      return error
    }
  }

  return null
}


export async function POST(req: Request) {
  try {
    const { name } = await req.json()
    if (!name) return NextResponse.json({ error: "name required" }, { status: 400 })

    // generate tenant keys
    const { publicKey, privateKey, encKey } = generateTenantKeys()

    // check if tenant name already exists
    const existing = await prisma.tenant.findFirst({ where: { name } })
    if (existing) {
      return NextResponse.json({ error: 'tenant name already registered' }, { status: 409 })
    }

    // create tenant row
    const tenant = await prisma.tenant.create({ data: { name, publicKey } })

    // prepare secrets dengan description
    const secrets = [
      {
        name: `tenant_${tenant.id}_private_key`,
        description: `Private key for tenant ${tenant.id}`,
        secret: privateKey,
      },
      {
        name: `tenant_${tenant.id}_enc_key`,
        description: `Symmetric key for tenant ${tenant.id}`,
        secret: encKey,
      },
    ]

    // insert ke Vault
    const vaultErr = await insertVaultSecrets(secrets)
    if (vaultErr) {
      try {
        await prisma.tenant.delete({ where: { id: tenant.id } })
      } catch (delErr) {
        console.error("Error deleting tenant after vault fail:", delErr)
      }
      return NextResponse.json(
        { error: vaultErr instanceof Error ? vaultErr.message : JSON.stringify(vaultErr) },
        { status: 500 }
      )
    }

    return NextResponse.json({
      tenantId: tenant.id,
      name: tenant.name,
      message: "Tenant registered successfully"
    })

  } catch (err) {
    console.error("POST /register error:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    )
  }
}