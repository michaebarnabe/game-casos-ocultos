import { uploadJSON } from './utils/r2Client.js'
import { checkAuth } from './utils/auth.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-access-key')
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Método não permitido' })
  }

  const auth = checkAuth(req)
  if (!auth.valid) {
    return res.status(401).json({ success: false, error: auth.message })
  }

  try {
    const caso = req.body
    const key = caso.arquivoNome || `${caso.id}.json`
    
    await uploadJSON(`casos/${key}`, caso)
    
    res.json({ success: true, message: `Caso ${key} salvo no R2!` })
  } catch (error) {
    console.error('Erro ao salvar:', error)
    res.status(500).json({ success: false, error: error.message })
  }
}