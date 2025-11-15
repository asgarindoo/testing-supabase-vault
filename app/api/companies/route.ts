// app/api/companies/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { supabase } from '@/lib/supabase'
import { signData, encryptWithSymmetricKey, decryptWithSymmetricKey, verifyData } from '@/lib/crypto'

export async function getSecret(secretName: string): Promise<string | null> {
  const { data, error } = await supabase.rpc('read_secret', { secret_name: secretName })

  if (error) {
    console.error(`RPC read_secret error for ${secretName}:`, error)
    throw new Error(error.message || `Failed to read secret ${secretName}`)
  }

  if (data == null) return null
  return String(data)
}

/**
 * POST: create company for tenant
 * body: { tenantId: number, name: string, industry?: string }
 */
export async function POST(req: Request) {
  try {
    const { tenantId, name, industry } = await req.json()
    if (!tenantId || !name) {
      return NextResponse.json({ error: 'tenantId and name required' }, { status: 400 })
    }

    // Get keys from Vault via RPC
    const privateKey = await getSecret(`tenant_${tenantId}_private_key`)
    const encKey = await getSecret(`tenant_${tenantId}_enc_key`)

    if (!privateKey || !encKey) {
      return NextResponse.json({ error: 'missing keys in vault' }, { status: 500 })
    }

    // Encrypt sensitive fields
    const encryptedName = encryptWithSymmetricKey(encKey, name)
    const encryptedIndustry = industry
      ? encryptWithSymmetricKey(encKey, industry)
      : null

    // Create JSON object and sign
    const dataObject = { name, industry: industry || null }
    const dataString = JSON.stringify(dataObject)
    const signature = signData(privateKey, dataString)

    // Save to Prisma
    const company = await prisma.company.create({
      data: {
        tenantId,
        name: encryptedName,
        industry: encryptedIndustry,
        signature,
      },
    })

    return NextResponse.json(company)
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error'
    console.error('Create company error:', error)
    return NextResponse.json({ error }, { status: 500 })
  }
}

/**
 * GET: list companies for tenantId query param
 * GET /api/companies?tenantId=1
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const tenantId = Number(url.searchParams.get('tenantId'))
    if (!tenantId) {
      return NextResponse.json({ error: 'tenantId required' }, { status: 400 })
    }

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } })
    if (!tenant) {
      return NextResponse.json({ error: 'tenant not found' }, { status: 404 })
    }

    const companies = await prisma.company.findMany({ where: { tenantId } })

    // Get enc key from Vault via RPC
    const encKey = companies.length > 0 ? await getSecret(`tenant_${tenantId}_enc_key`) : null

    const results = companies
      .map((company: { id: number; name: string; industry: string | null; signature: string; createdAt: Date }) => {
        const decrypted = {
          name: encKey ? decryptWithSymmetricKey(encKey, company.name) : null,
          industry: company.industry
            ? encKey
              ? decryptWithSymmetricKey(encKey, company.industry)
              : null
            : null,
        }

        const verified = verifyData(
          tenant.publicKey,
          JSON.stringify(decrypted),
          company.signature
        )

        if (!verified) {
          console.warn(`[COMPANIES] Invalid signature for company ${company.id} (tenantId: ${tenantId})`)
          console.warn(`[COMPANIES] Expected signature to match: ${JSON.stringify(decrypted)}`)
          return null // Filter out invalid records
        }

        return {
          id: company.id,
          name: decrypted.name,
          industry: decrypted.industry,
          signatureValid: verified,
          createdAt: company.createdAt,
        }
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)

    return NextResponse.json({ tenant: { id: tenant.id, name: tenant.name }, items: results })
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error'
    console.error('Get companies error:', error)
    return NextResponse.json({ error }, { status: 500 })
  }
}
