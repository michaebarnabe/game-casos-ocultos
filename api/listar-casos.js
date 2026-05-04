import { listObjects, getJSON } from './utils/r2Client.js'
import { checkAuth } from './utils/auth.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-access-key')
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido' })
  }

  const auth = checkAuth(req)
  if (!auth.valid) {
    return res.status(401).json({ error: auth.message })
  }

  try {
    const keys = await listObjects('casos/')
    
    const casos = await Promise.all(
      keys.map(key => getJSON(key).catch(err => {
        console.error(`Erro ao carregar ${key}:`, err)
        return null
      }))
    )
    
    const casosValidos = casos.filter(Boolean).sort((a, b) => a.id.localeCompare(b.id))
    
    res.json(casosValidos)
  } catch (error) {
    console.error('Erro ao listar casos:', error)
    res.status(500).json({ error: error.message })
  }
}