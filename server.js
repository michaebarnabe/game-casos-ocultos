import express from 'express'
import cors from 'cors'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()
app.use(cors())
app.use(express.json())

app.post('/api/salvar-caso', (req, res) => {
  try {
    const caso = req.body
    const fileName = caso.arquivoNome || `${caso.id}.json`
    const filePath = path.join(__dirname, 'src', 'cases', fileName)
    
    const { arquivoNome, ...casoSemArquivoNome } = caso
    
    fs.writeFileSync(filePath, JSON.stringify(casoSemArquivoNome, null, 2), 'utf-8')
    
    res.json({ success: true, message: `Caso ${fileName} salvo com sucesso!` })
  } catch (error) {
    console.error('Erro ao salvar caso:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

const PORT = 3001
app.listen(PORT, () => {
  console.log(`🎯 Servidor de casos rodando em http://localhost:${PORT}`)
})