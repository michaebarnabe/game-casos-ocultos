import express from 'express'
import cors from 'cors'
import { createClient } from '@vercel/kv/rest'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const kv = createClient({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
})

const app = express()
app.use(cors())
app.use(express.json())

app.post('/api/salvar-caso', async (req, res) => {
  try {
    const caso = req.body
    const key = caso.arquivoNome || caso.id
    
    const { arquivoNome, ...casoSemArquivoNome } = caso
    
    await kv.set(`caso:${key}`, casoSemArquivoNome)
    
    res.json({ success: true, message: `Caso ${key} salvo com sucesso!` })
  } catch (error) {
    console.error('Erro ao salvar caso:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

const PORT = 3001
app.listen(PORT, () => {
  console.log(`🎯 Servidor de casos rodando em http://localhost:${PORT}`)
})