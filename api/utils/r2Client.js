import { S3Client, GetObjectCommand, ListObjectsV2Command, PutObjectCommand } from '@aws-sdk/client-s3'
import { Upload } from '@aws-sdk/lib-storage'

const s3Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT || process.env.VITE_R2_ENDPOINT || 'https://bbb5b2434106b73a914768aaa82760bc.r2.cloudflarestorage.com',
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || process.env.VITE_R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || process.env.VITE_R2_SECRET_ACCESS_KEY,
  },
})

const BUCKET = process.env.R2_BUCKET || process.env.VITE_R2_BUCKET || 'game-caso-oculto-json'


export async function uploadJSON(key, data) {
  const upload = new Upload({
    client: s3Client,
    params: {
      Bucket: BUCKET,
      Key: key,
      Body: JSON.stringify(data, null, 2),
      ContentType: 'application/json',
    },
  })
  await upload.done()
}

export async function uploadImage(key, imageUrl) {
  const response = await fetch(imageUrl)
  if (!response.ok) throw new Error(`Falha ao baixar imagem: ${response.statusText}`)
  
  const arrayBuffer = await response.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  const upload = new Upload({
    client: s3Client,
    params: {
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: response.headers.get('content-type') || 'image/jpeg',
    },
  })
  await upload.done()
}

export async function getJSON(key) {
  const response = await s3Client.send(new GetObjectCommand({
    Bucket: BUCKET,
    Key: key,
  }))
  
  const stream = response.Body
  const chunks = []
  
  for await (const chunk of stream) {
    chunks.push(chunk)
  }
  
  return JSON.parse(Buffer.concat(chunks).toString())
}

export async function listObjects(prefix = '') {
  const response = await s3Client.send(new ListObjectsV2Command({
    Bucket: BUCKET,
    Prefix: prefix,
  }))
  
  return response.Contents?.map(c => c.Key) || []
}

export async function uploadJSONSimple(key, data) {
  await s3Client.send(new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: JSON.stringify(data, null, 2),
    ContentType: 'application/json',
  }))
}

export { s3Client, BUCKET }