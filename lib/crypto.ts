// lib/crypto.ts
import crypto from 'crypto'

/** Generate Ed25519 keypair (PEM) and symmetric key for encryption (base64) */
export function generateTenantKeys() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519', {
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  })

  // generate 32 bytes symmetric key for AES-256-GCM, encode base64
  const encKey = crypto.randomBytes(32).toString('base64')

  return { publicKey, privateKey, encKey }
}

/** Sign data with Ed25519 privateKeyPEM, returns base64 signature */
export function signData(privateKeyPem: string, data: string) {
  const sig = crypto.sign(null, Buffer.from(data, 'utf8'), {
    key: privateKeyPem,
  })
  return sig.toString('base64')
}

/** Verify signature (base64) using publicKey PEM */
export function verifyData(publicKeyPem: string, data: string, signatureBase64: string) {
  const sig = Buffer.from(signatureBase64, 'base64')
  return crypto.verify(null, Buffer.from(data, 'utf8'), { key: publicKeyPem }, sig)
}

/**
 * AES-256-GCM encrypt: returns base64 of iv + tag + ciphertext combined
 * storage format: base64(iv)::base64(tag)::base64(ciphertext)
 */
export function encryptWithSymmetricKey(encKeyBase64: string, plaintext: string) {
  const key = Buffer.from(encKeyBase64, 'base64') // 32 bytes
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${iv.toString('base64')}::${tag.toString('base64')}::${ciphertext.toString('base64')}`
}

export function decryptWithSymmetricKey(encKeyBase64: string, combined: string) {
  const key = Buffer.from(encKeyBase64, 'base64')
  const [ivB64, tagB64, ctB64] = combined.split('::')
  if (!ivB64 || !tagB64 || !ctB64) throw new Error('invalid encrypted format')
  const iv = Buffer.from(ivB64, 'base64')
  const tag = Buffer.from(tagB64, 'base64')
  const ciphertext = Buffer.from(ctB64, 'base64')
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(tag)
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()])
  return decrypted.toString('utf8')
}
