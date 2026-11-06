// ECMA-376 Agile Encryption(MS-OFFCRYPTO 2.3.4.11~2.3.4.14) 암호화·복호화.
// 비밀번호가 걸린 xlsx(`encrypted.xlsx`)를 msoffcrypto-tool 없이 만들려고 둔다.
// 소금·검증 입력·중간 키·HMAC 키는 고정 문자열에서 SHA-512 로 뽑아 난수 없이 같은 바이트를 낸다.
import { createCipheriv, createDecipheriv, createHash, createHmac } from 'node:crypto'
import * as XLSX from 'xlsx'

const KEY_BYTES = 32
const BLOCK_SIZE = 16
const HASH_SIZE = 64
const SALT_SIZE = 16
const SPIN_COUNT = 100000
const SEGMENT_SIZE = 4096

const BLOCK_KEY_VERIFIER_INPUT = Buffer.from('fea7d2763b4b9e79', 'hex')
const BLOCK_KEY_VERIFIER_VALUE = Buffer.from('d7aa0f6d3061344e', 'hex')
const BLOCK_KEY_KEY_VALUE = Buffer.from('146e0be7abacd0d6', 'hex')
const BLOCK_KEY_HMAC_KEY = Buffer.from('5fb2ad010cb9e1f6', 'hex')
const BLOCK_KEY_HMAC_VALUE = Buffer.from('a0677f02b22c8433', 'hex')

const sha512 = (...parts: Uint8Array[]): Buffer => {
  const hash = createHash('sha512')
  for (const part of parts) hash.update(part)
  return hash.digest()
}

const le32 = (n: number): Buffer => {
  const b = Buffer.alloc(4)
  b.writeUInt32LE(n)
  return b
}

/** 고정 문자열에서 정해진 길이의 바이트를 뽑는다. 난수 호출 대신 쓴다. */
const derive = (label: string, length: number): Buffer =>
  sha512(Buffer.from(`market-settlement-check/fixture/${label}`, 'utf8')).subarray(0, length)

function aesCbc(mode: 'encrypt' | 'decrypt', key: Buffer, iv: Buffer, data: Uint8Array): Buffer {
  const cipher =
    mode === 'encrypt' ? createCipheriv('aes-256-cbc', key, iv) : createDecipheriv('aes-256-cbc', key, iv)
  cipher.setAutoPadding(false)
  return Buffer.concat([cipher.update(data), cipher.final()])
}

// 비밀번호 해시를 spinCount 번 되풀이한 값
function passwordHash(salt: Buffer, password: string): Buffer {
  let h = sha512(salt, Buffer.from(password, 'utf16le'))
  for (let i = 0; i < SPIN_COUNT; i++) h = sha512(le32(i), h)
  return h
}

// 블록 키별로 쓸 AES 키. SHA-512 해시(64바이트)를 키 길이(32바이트)로 자른다.
function blockKey(h: Buffer, block: Buffer): Buffer {
  return sha512(h, block).subarray(0, KEY_BYTES)
}

const segmentIv = (keyDataSalt: Buffer, index: number): Buffer =>
  sha512(keyDataSalt, le32(index)).subarray(0, BLOCK_SIZE)

const integrityIv = (keyDataSalt: Buffer, block: Buffer): Buffer =>
  sha512(keyDataSalt, block).subarray(0, BLOCK_SIZE)

const padTo16 = (data: Uint8Array): Buffer => {
  const rest = data.length % BLOCK_SIZE
  return rest === 0 ? Buffer.from(data) : Buffer.concat([data, Buffer.alloc(BLOCK_SIZE - rest)])
}

function encryptSegments(plain: Uint8Array, key: Buffer, keyDataSalt: Buffer): Buffer {
  const parts: Buffer[] = []
  for (let offset = 0, i = 0; offset < plain.length; offset += SEGMENT_SIZE, i++) {
    const segment = padTo16(plain.subarray(offset, offset + SEGMENT_SIZE))
    parts.push(aesCbc('encrypt', key, segmentIv(keyDataSalt, i), segment))
  }
  return Buffer.concat(parts)
}

function decryptSegments(cipherText: Uint8Array, key: Buffer, keyDataSalt: Buffer): Buffer {
  const parts: Buffer[] = []
  for (let offset = 0, i = 0; offset < cipherText.length; offset += SEGMENT_SIZE, i++) {
    parts.push(aesCbc('decrypt', key, segmentIv(keyDataSalt, i), cipherText.subarray(offset, offset + SEGMENT_SIZE)))
  }
  return Buffer.concat(parts)
}

const b64 = (b: Uint8Array) => Buffer.from(b).toString('base64')

const cipherAttrs = (extra: string) =>
  `saltSize="${SALT_SIZE}" blockSize="${BLOCK_SIZE}" keyBits="${KEY_BYTES * 8}" hashSize="${HASH_SIZE}" ` +
  `cipherAlgorithm="AES" cipherChaining="ChainingModeCBC" hashAlgorithm="SHA512"${extra}`

/** zip 바이트(평문 xlsx)를 Agile Encryption CFB 바이트로 감싼다. */
export function encryptAgile(zipBytes: Uint8Array, password: string): Uint8Array {
  const keyDataSalt = derive('key-data-salt', SALT_SIZE)
  const passwordSalt = derive('password-salt', SALT_SIZE)
  const verifierInput = derive('verifier-input', SALT_SIZE)
  const intermediateKey = derive('intermediate-key', KEY_BYTES)
  const hmacKey = derive('hmac-key', HASH_SIZE)

  const h = passwordHash(passwordSalt, password)
  const encryptedVerifierInput = aesCbc('encrypt', blockKey(h, BLOCK_KEY_VERIFIER_INPUT), passwordSalt, verifierInput)
  const encryptedVerifierValue = aesCbc(
    'encrypt',
    blockKey(h, BLOCK_KEY_VERIFIER_VALUE),
    passwordSalt,
    padTo16(sha512(verifierInput)),
  )
  const encryptedKeyValue = aesCbc('encrypt', blockKey(h, BLOCK_KEY_KEY_VALUE), passwordSalt, intermediateKey)

  const size = Buffer.alloc(8)
  size.writeBigUInt64LE(BigInt(zipBytes.length))
  const encryptedPackage = Buffer.concat([size, encryptSegments(zipBytes, intermediateKey, keyDataSalt)])

  const hmacValue = createHmac('sha512', hmacKey).update(encryptedPackage).digest()
  const encryptedHmacKey = aesCbc('encrypt', intermediateKey, integrityIv(keyDataSalt, BLOCK_KEY_HMAC_KEY), hmacKey)
  const encryptedHmacValue = aesCbc('encrypt', intermediateKey, integrityIv(keyDataSalt, BLOCK_KEY_HMAC_VALUE), hmacValue)

  const xml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
    '<encryption xmlns="http://schemas.microsoft.com/office/2006/encryption" ' +
    'xmlns:p="http://schemas.microsoft.com/office/2006/keyEncryptor/password" ' +
    'xmlns:c="http://schemas.microsoft.com/office/2006/keyEncryptor/certificate">' +
    `<keyData ${cipherAttrs(` saltValue="${b64(keyDataSalt)}"`)}/>` +
    `<dataIntegrity encryptedHmacKey="${b64(encryptedHmacKey)}" encryptedHmacValue="${b64(encryptedHmacValue)}"/>` +
    '<keyEncryptors><keyEncryptor uri="http://schemas.microsoft.com/office/2006/keyEncryptor/password">' +
    `<p:encryptedKey spinCount="${SPIN_COUNT}" ${cipherAttrs(
      ` saltValue="${b64(passwordSalt)}" encryptedVerifierHashInput="${b64(encryptedVerifierInput)}"` +
        ` encryptedVerifierHashValue="${b64(encryptedVerifierValue)}" encryptedKeyValue="${b64(encryptedKeyValue)}"`,
    )}/>` +
    '</keyEncryptor></keyEncryptors></encryption>'
  // 버전 4.4, 플래그 0x40
  const encryptionInfo = Buffer.concat([Buffer.from([4, 0, 4, 0, 0x40, 0, 0, 0]), Buffer.from(xml, 'utf8')])

  const cfb = XLSX.CFB.utils.cfb_new()
  XLSX.CFB.utils.cfb_add(cfb, 'EncryptionInfo', encryptionInfo)
  XLSX.CFB.utils.cfb_add(cfb, 'EncryptedPackage', encryptedPackage)
  return new Uint8Array(XLSX.CFB.write(cfb, { type: 'buffer' }))
}

function xmlAttr(xml: string, tag: string, name: string): string {
  const element = new RegExp(`<${tag}\\b[^>]*>`).exec(xml)?.[0] ?? ''
  const value = new RegExp(`\\b${name}="([^"]*)"`).exec(element)?.[1]
  if (value === undefined) throw new Error(`EncryptionInfo 에 ${tag} 의 ${name} 이 없다`)
  return value
}

/** Agile Encryption CFB 바이트를 풀어 평문 zip 바이트를 낸다. 비밀번호가 틀리면 예외를 던진다. */
export function decryptAgile(cfbBytes: Uint8Array, password: string): Uint8Array {
  const cfb = XLSX.CFB.read(Buffer.from(cfbBytes), { type: 'buffer' })
  const info = Buffer.from(XLSX.CFB.find(cfb, 'EncryptionInfo').content)
  const encryptedPackage = Buffer.from(XLSX.CFB.find(cfb, 'EncryptedPackage').content)
  const xml = info.subarray(8).toString('utf8')

  const keyDataSalt = Buffer.from(xmlAttr(xml, 'keyData', 'saltValue'), 'base64')
  const passwordSalt = Buffer.from(xmlAttr(xml, 'p:encryptedKey', 'saltValue'), 'base64')
  const attr = (name: string) => Buffer.from(xmlAttr(xml, 'p:encryptedKey', name), 'base64')

  const h = passwordHash(passwordSalt, password)
  const verifierInput = aesCbc('decrypt', blockKey(h, BLOCK_KEY_VERIFIER_INPUT), passwordSalt, attr('encryptedVerifierHashInput'))
  const verifierValue = aesCbc('decrypt', blockKey(h, BLOCK_KEY_VERIFIER_VALUE), passwordSalt, attr('encryptedVerifierHashValue'))
  if (!sha512(verifierInput).equals(verifierValue.subarray(0, HASH_SIZE))) {
    throw new Error('비밀번호가 맞지 않는다')
  }
  const intermediateKey = aesCbc('decrypt', blockKey(h, BLOCK_KEY_KEY_VALUE), passwordSalt, attr('encryptedKeyValue'))

  const size = Number(encryptedPackage.readBigUInt64LE(0))
  const plain = decryptSegments(encryptedPackage.subarray(8), intermediateKey.subarray(0, KEY_BYTES), keyDataSalt)
  return new Uint8Array(plain.subarray(0, size))
}
