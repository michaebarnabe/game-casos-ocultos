import { uploadImage } from './utils/r2Client.js'
import { checkAuth } from './utils/auth.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-access-key')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ success: false, error: 'Método não permitido' })

  const auth = checkAuth(req)
  if (!auth.valid) return res.status(401).json({ success: false, error: auth.message })

  try {
    const { imageUrl, fileName } = req.body

    // 🛡️ SEGURANÇA: Prevenção de SSRF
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
}
