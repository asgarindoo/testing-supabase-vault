// app/api/contacts/route.ts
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
 * POST: create contact for tenant
 * body: { tenantId: number, name: string, email: string, phone?: string }
 */
export async function POST(req: Request) {
  try {
    const { tenantId, name, email, phone } = await req.json()
    if (!tenantId || !name || !email) {
      return NextResponse.json({ error: 'tenantId, name, and email required' }, { status: 400 })
    }

    // Get keys from Vault via RPC
    const privateKey = await getSecret(`tenant_${tenantId}_private_key`)
    const encKey = await getSecret(`tenant_${tenantId}_enc_key`)

    if (!privateKey || !encKey) {
      return NextResponse.json({ error: 'missing keys in vault' }, { status: 500 })
    }

    // Encrypt sensitive fields
    const encryptedName = encryptWithSymmetricKey(encKey, name)
    const encryptedEmail = encryptWithSymmetricKey(encKey, email)
    const encryptedPhone = phone
      ? encryptWithSymmetricKey(encKey, phone)
      : null

    // Create JSON object and sign
    const dataObject = { name, email, phone: phone || null }
    const dataString = JSON.stringify(dataObject)
    const signature = signData(privateKey, dataString)

    // Save to Prisma
    const contact = await prisma.contact.create({
      data: {
        tenantId,
        name: encryptedName,
        email: encryptedEmail,
        phone: encryptedPhone,
        signature,
      },
    })

    return NextResponse.json(contact)
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error'
    console.error('Create contact error:', error)
    return NextResponse.json({ error }, { status: 500 })
  }
}

/**
 * GET: list contacts for tenantId query param
 * GET /api/contacts?tenantId=1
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

    const contacts = await prisma.contact.findMany({ where: { tenantId } })

    // Get enc key from Supabase Vault if we have any contacts
    const encKey = contacts.length > 0 ? await getSecret(`tenant_${tenantId}_enc_key`) : null

    const results = contacts
      .map((contact) => {
        const decrypted = {
          name: encKey ? decryptWithSymmetricKey(encKey, contact.name) : null,
          email: encKey ? decryptWithSymmetricKey(encKey, contact.email) : null,
          phone: contact.phone
            ? encKey
              ? decryptWithSymmetricKey(encKey, contact.phone)
              : null
            : null,
        }

        const verified = verifyData(
          tenant.publicKey,
          JSON.stringify(decrypted),
          contact.signature
        )

        if (!verified) {
          console.warn(`[CONTACTS] Invalid signature for contact ${contact.id} (tenantId: ${tenantId})`)
          console.warn(`[CONTACTS] Expected signature to match: ${JSON.stringify(decrypted)}`)
          return null // Filter out invalid records
        }

        return {
          id: contact.id,
          name: decrypted.name,
          email: decrypted.email,
          phone: decrypted.phone,
          signatureValid: verified,
          createdAt: contact.createdAt,
        }
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)

    return NextResponse.json({ tenant: { id: tenant.id, name: tenant.name }, items: results })
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error'
    console.error('Get contacts error:', error)
    return NextResponse.json({ error }, { status: 500 })
  }
}

/**
 * DELETE: delete contact
 * body: { tenantId: number, id: number }
 */
export async function DELETE(req: Request) {
  try {
    const { tenantId, id } = await req.json()
    if (!tenantId || !id) {
      return NextResponse.json({ error: 'tenantId and id required' }, { status: 400 })
    }

    const contact = await prisma.contact.findUnique({ where: { id } })
    if (!contact || contact.tenantId !== tenantId) {
      return NextResponse.json({ error: 'contact not found' }, { status: 404 })
    }

    await prisma.contact.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error'
    console.error('Delete contact error:', error)
    return NextResponse.json({ error }, { status: 500 })
  }
}
