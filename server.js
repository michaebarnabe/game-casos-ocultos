import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import { S3Client, GetObjectCommand, ListObjectsV2Command, PutObjectCommand } from '@aws-sdk/client-s3'
import { Upload } from '@aws-sdk/lib-storage'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const R2_ENDPOINT = process.env.R2_ENDPOINT || process.env.VITE_R2_ENDPOINT || 'https://bbb5b2434106b73a914768aaa82760bc.r2.cloudflarestorage.com'
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID || process.env.VITE_R2_ACCESS_KEY_ID
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY || process.env.VITE_R2_SECRET_ACCESS_KEY
const R2_BUCKET = process.env.R2_BUCKET || process.env.R2_BUCKET_NAME || process.env.VITE_R2_BUCKET || 'game-caso-oculto-json'
const ACCESS_SECRET = process.env.ACCESS_SECRET || process.env.VITE_ACCESS_SECRET
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || process.env.VITE_DEEPSEEK_API_KEY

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

async function uploadImage(key, imageUrl) {
  console.log(`[R2] Iniciando download da imagem: ${imageUrl}`)
  const response = await fetch(imageUrl)
  if (!response.ok) {
    throw new Error(`Falha ao baixar imagem do Pollinations: ${response.status} ${response.statusText}`)
  }
  
  const arrayBuffer = await response.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  console.log(`[R2] Imagem baixada. Tamanho: ${(buffer.length / 1024).toFixed(2)} KB. Fazendo upload para: ${key}`)

  // Usando PutObjectCommand direto para maior controle de erro em arquivos menores
  await s3Client.send(new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: buffer,
    ContentType: response.headers.get('content-type') || 'image/jpeg',
  }))
  
  console.log(`[R2] Upload concluído com sucesso: ${key}`)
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

app.post('/api/salvar-imagem', async (req, res) => {
  const auth = checkAuth(req)
  if (!auth.valid) return res.status(401).json({ success: false, error: auth.message })
  
  try {
    const { imageUrl, fileName } = req.body

    // 🛡️ SEGURANÇA: Prevenção de SSRF
    // Bloqueia qualquer tentativa de fazer o servidor buscar URLs que não sejam do Pollinations
    if (!imageUrl || !imageUrl.startsWith('https://image.pollinations.ai/')) {
      return res.status(400).json({ success: false, error: 'Origem da imagem não autorizada.' })
    }

    const key = `imagens/${fileName}`
    await uploadImage(key, imageUrl)
    res.json({ success: true, message: `Imagem ${fileName} salva no R2!`, key })
  } catch (error) {
    console.error('Erro ao salvar imagem:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

app.get('/api/imagem/*', async (req, res) => {
  try {
    const key = req.params[0]

    // 🛡️ SEGURANÇA: Prevenção de Path Traversal
    // Garante que o usuário só possa acessar arquivos dentro da pasta 'imagens/'
    // e impede o uso de '..' para subir níveis de diretório
    if (!key.startsWith('imagens/') || key.includes('..')) {
      return res.status(403).send('Acesso negado: você só pode acessar arquivos na pasta de imagens.')
    }

    // Validação básica de extensão para garantir que são apenas imagens
    const ext = path.extname(key).toLowerCase()
    const validExts = ['.jpg', '.jpeg', '.png', '.webp', '.gif']
    if (!validExts.includes(ext)) {
      return res.status(403).send('Acesso negado: formato de arquivo não permitido.')
    }

    const response = await s3Client.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }))
    
    res.setHeader('Content-Type', response.ContentType || 'image/jpeg')
    res.setHeader('Cache-Control', 'public, max-age=31536000') // 1 year cache
    
    const stream = response.Body
    for await (const chunk of stream) {
      res.write(chunk)
    }
    res.end()
  } catch (error) {
    console.error('Erro ao buscar imagem:', error)
    res.status(404).send('Imagem não encontrada')
  }
})

app.post('/api/gerar-caso', async (req, res) => {
  const auth = checkAuth(req)
  if (!auth.valid) return res.status(401).json({ error: auth.message })

  const { prompt, model = 'deepseek-chat' } = req.body
  
  if (!DEEPSEEK_API_KEY) {
    return res.status(500).json({ error: 'Configuração de IA ausente no servidor.' })
  }

  try {
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: 'system', content: 'Você é um assistente especializado em criar cenários de jogos de investigação. Sempre responda apenas com JSON válido.' },
          { role: 'user', content: prompt }
        ],
        temperature: 1.0
      })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Erro na DeepSeek')
    }

    const data = await response.json()
    res.json(data)
  } catch (error) {
    console.error('Erro ao gerar caso na IA:', error)
    res.status(500).json({ error: error.message })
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