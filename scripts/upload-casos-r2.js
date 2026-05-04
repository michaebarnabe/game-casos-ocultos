import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const s3Client = new S3Client({
  region: 'auto',
  endpoint: 'https://bbb5b2434106b73a914768aaa82760bc.r2.cloudflarestorage.com',
  credentials: {
    accessKeyId: '6d852dd9906fab7385e981f298af7b33',
    secretAccessKey: 'fad11db9488c84319793809caf85b3504ef5f95c38280841faaa2736a22beae2',
  },
})

const BUCKET = 'game-caso-oculto-json'
const CASES_DIR = path.join(__dirname, '../src/cases')

async function uploadFile(filePath) {
  const fileName = path.basename(filePath)
  const key = `casos/${fileName}`
  
  const content = fs.readFileSync(filePath, 'utf-8')
  const caso = JSON.parse(content)
  
  if (!caso.id) {
    caso.id = fileName.replace('.json', '')
  }
  
  const slug = caso.titulo
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
  
  caso.arquivoNome = `${caso.id}-${slug}.json`
  
  await s3Client.send(new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: JSON.stringify(caso, null, 2),
    ContentType: 'application/json',
  }))
  
  console.log(`✓ Uploaded: ${key}`)
}

async function main() {
  const files = fs.readdirSync(CASES_DIR).filter(f => f.endsWith('.json'))
  
  console.log(`Found ${files.length} case files\n`)
  
  for (const file of files) {
    const filePath = path.join(CASES_DIR, file)
    await uploadFile(filePath)
  }
  
  console.log('\n✓ All cases uploaded!')
}

main().catch(console.error)