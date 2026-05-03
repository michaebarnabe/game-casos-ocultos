import fs from 'fs'
import path from 'path'

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Método não permitido' })
  }

  try {
    const caso = req.body
    const fileName = `${caso.id}.json`
    
    const casesDir = path.join(process.cwd(), 'src', 'cases')
    
    if (!fs.existsSync(casesDir)) {
      fs.mkdirSync(casesDir, { recursive: true })
    }
    
    const filePath = path.join(casesDir, fileName)
    fs.writeFileSync(filePath, JSON.stringify(caso, null, 2), 'utf-8')
    
    res.json({ success: true, message: `Caso ${caso.id} salvo com sucesso!` })
  } catch (error) {
    console.error('Erro ao salvar caso:', error)
    res.status(500).json({ success: false, error: error.message })
  }
}