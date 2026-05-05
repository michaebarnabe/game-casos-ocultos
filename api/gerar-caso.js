import { checkAuth } from './utils/auth.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-access-key')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' })

  const auth = checkAuth(req)
  if (!auth.valid) return res.status(401).json({ error: auth.message })

  const { prompt, model = 'deepseek-chat' } = req.body
  const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || process.env.VITE_DEEPSEEK_API_KEY

  if (!DEEPSEEK_API_KEY) {
    return res.status(500).json({ error: 'Configuração de IA ausente no servidor da Vercel.' })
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
          { 
            role: 'system', 
            content: 'Você é um mestre de RPG e escritor de mistérios experiente. Gere casos criminais complexos e ricos em detalhes. É CRÍTICO incluir o array de "eventos" com reviravoltas (testemunhas que mentem, documentos que aparecem) e "detalhesOcultos" na cena do crime, conforme solicitado no modelo JSON.' 
          },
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
}
