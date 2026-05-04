export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ valida: false, mensagem: 'Método não permitido' })
  }

  const { chave } = req.body
  const ACCESS_SECRET = process.env.ACCESS_SECRET

  if (!ACCESS_SECRET) {
    return res.status(500).json({ valida: false, mensagem: 'Servidor não configurado' })
  }

  if (chave === ACCESS_SECRET) {
    return res.json({ valida: true })
  }

  return res.json({ valida: false, mensagem: 'Chave de acesso inválida' })
}