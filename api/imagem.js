import { s3Client, BUCKET } from './utils/r2Client.js'
import { GetObjectCommand } from '@aws-sdk/client-s3'
import path from 'path'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')

  if (req.method === 'OPTIONS') return res.status(200).end()

  try {
    // Na Vercel, pegamos o path da query string se usarmos rewrites ou da URL
    const url = new URL(req.url, `http://${req.headers.host}`)
    const key = url.pathname.replace('/api/imagem/', '')

    // 🛡️ SEGURANÇA: Prevenção de Path Traversal
    if (!key.startsWith('imagens/') || key.includes('..')) {
      return res.status(403).send('Acesso negado.')
    }

    const ext = path.extname(key).toLowerCase()
    const validExts = ['.jpg', '.jpeg', '.png', '.webp', '.gif']
    if (!validExts.includes(ext)) {
      return res.status(403).send('Formato não permitido.')
    }

    const response = await s3Client.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }))
    
    res.setHeader('Content-Type', response.ContentType || 'image/jpeg')
    res.setHeader('Cache-Control', 'public, max-age=31536000')
    
    const stream = response.Body
    const chunks = []
    for await (const chunk of stream) {
      chunks.push(chunk)
    }
    res.send(Buffer.concat(chunks))
  } catch (error) {
    console.error('Erro ao buscar imagem:', error)
    res.status(404).send('Imagem não encontrada')
  }
}
