// app/api/notes/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { supabase } from '@/lib/supabase'
import { signData, encryptWithSymmetricKey, decryptWithSymmetricKey, verifyData } from '@/lib/crypto'

/**
 * POST: create note for tenant
 * body: { tenantId: number, title: string, content: string }
 */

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
 * POST: create note for tenant
 */
export async function POST(req: Request) {
  try {
    const { tenantId, title, content } = await req.json()
    if (!tenantId || !title || !content) {
      return NextResponse.json({ error: 'tenantId, title, and content required' }, { status: 400 })
    }

    // Ambil keys dari Vault
    const privateKey = await getSecret(`tenant_${tenantId}_private_key`)
    const encKey = await getSecret(`tenant_${tenantId}_enc_key`)

    if (!privateKey || !encKey) {
      return NextResponse.json({ error: 'missing keys in vault' }, { status: 500 })
    }

    // Encrypt dan sign
    const encryptedTitle = encryptWithSymmetricKey(encKey, title)
    const encryptedContent = encryptWithSymmetricKey(encKey, content)
    const signature = signData(privateKey, JSON.stringify({ title, content }))

    // Simpan ke Prisma
    const note = await prisma.note.create({
      data: { tenantId, title: encryptedTitle, content: encryptedContent, signature },
    })

    return NextResponse.json(note)
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error'
    console.error('POST /notes error:', error)
    return NextResponse.json({ error }, { status: 500 })
  }
}

/**
 * GET: list notes for tenantId query param
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const tenantId = Number(url.searchParams.get('tenantId'))
    if (!tenantId) return NextResponse.json({ error: 'tenantId required' }, { status: 400 })

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } })
    if (!tenant) return NextResponse.json({ error: 'tenant not found' }, { status: 404 })

    const notes = await prisma.note.findMany({ where: { tenantId } })

    // Ambil encKey dari Vault kalau ada note
    const encKey = notes.length > 0 ? await getSecret(`tenant_${tenantId}_enc_key`) : null

    const results = notes
      .map(note => {
        const decrypted = {
          title: encKey ? decryptWithSymmetricKey(encKey, note.title) : null,
          content: encKey ? decryptWithSymmetricKey(encKey, note.content) : null,
        }

        const verified = verifyData(tenant.publicKey, JSON.stringify(decrypted), note.signature)

        if (!verified) {
          console.warn(`[NOTES] Invalid signature for note ${note.id} (tenantId: ${tenantId})`)
          console.warn(`[NOTES] Expected signature to match: ${JSON.stringify(decrypted)}`)
          return null // Filter out invalid records
        }

        return {
          id: note.id,
          ...decrypted,
          signatureValid: verified,
          createdAt: note.createdAt,
        }
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)

    return NextResponse.json({ tenant: { id: tenant.id, name: tenant.name }, items: results })
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error'
    console.error('GET /notes error:', error)
    return NextResponse.json({ error }, { status: 500 })
  }
}