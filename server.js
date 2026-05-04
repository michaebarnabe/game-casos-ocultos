import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import { S3Client, GetObjectCommand, ListObjectsV2Command, PutObjectCommand } from '@aws-sdk/client-s3'
import { Upload } from '@aws-sdk/lib-storage'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const R2_ENDPOINT = process.env.VITE_R2_ENDPOINT || process.env.R2_ENDPOINT || 'https://bbb5b2434106b73a914768aaa82760bc.r2.cloudflarestorage.com'
const R2_ACCESS_KEY_ID = process.env.VITE_R2_ACCESS_KEY_ID || process.env.R2_ACCESS_KEY_ID
const R2_SECRET_ACCESS_KEY = process.env.VITE_R2_SECRET_ACCESS_KEY || process.env.R2_SECRET_ACCESS_KEY
const R2_BUCKET = process.env.VITE_R2_BUCKET || process.env.R2_BUCKET_NAME || 'game-caso-oculto-json'
const ACCESS_SECRET = process.env.VITE_ACCESS_SECRET || process.env.ACCESS_SECRET

const s3Client = new S3Client({
  region: 'auto',
  endpoint: R2_ENDPOINT,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
})

const BUCKET = R2_BUCKET

const app = express()
app.use(cors())
app.use(express.json())

function checkAuth(req) {
  const authHeader = req.headers['x-access-key'] || req.headers['X-Access-Key']
  if (!ACCESS_SECRET) return { valid: true }
  if (!authHeader) return { valid: false, message: 'Chave não fornecida' }
  if (authHeader !== ACCESS_SECRET) return { valid: false, message: 'Chave inválida' }
  return { valid: true }
}

async function uploadJSON(key, data) {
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

async function getJSON(key) {
  const response = await s3Client.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }))
  const stream = response.Body
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)
  return JSON.parse(Buffer.concat(chunks).toString())
}

async function listObjects(prefix = '') {
  const response = await s3Client.send(new ListObjectsV2Command({ Bucket: BUCKET, Prefix: prefix }))
  return response.Contents?.map(c => c.Key) || []
}

app.get('/api/listar-casos', async (req, res) => {
  const auth = checkAuth(req)
  if (!auth.valid) return res.status(401).json({ error: auth.message })
  
  try {
    const keys = await listObjects('casos/')
    const casos = await Promise.all(keys.map(key => getJSON(key).catch(() => null)))
    const casosValidos = casos.filter(Boolean).sort((a, b) => a.id.localeCompare(b.id))
    res.json(casosValidos)
  } catch (error) {
    console.error('Erro ao listar:', error)
    res.status(500).json({ error: error.message })
  }
})

app.post('/api/salvar-caso', async (req, res) => {
  const auth = checkAuth(req)
  if (!auth.valid) return res.status(401).json({ success: false, error: auth.message })
  
  try {
    const caso = req.body
    const key = caso.arquivoNome || `${caso.id}.json`
    await uploadJSON(`casos/${key}`, caso)
    res.json({ success: true, message: `Caso ${key} salvo no R2!` })
  } catch (error) {
    console.error('Erro ao salvar:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

app.post('/api/validar-chave', async (req, res) => {
  const { chave } = req.body
  if (!ACCESS_SECRET) return res.status(500).json({ valida: false, mensagem: 'Servidor não configurado' })
  if (chave === ACCESS_SECRET) return res.json({ valida: true })
  return res.json({ valida: false, mensagem: 'Chave inválida' })
})

const PORT = 3001
app.listen(PORT, () => {
  console.log(`🎯 Servidor rodando em http://localhost:${PORT}`)
})