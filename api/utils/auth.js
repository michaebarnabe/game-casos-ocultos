const ACCESS_SECRET = process.env.ACCESS_SECRET

export function checkAuth(req) {
  const headers = req.headers
  const authHeader = headers.get('x-access-key') || headers.get('X-Access-Key') || headers['x-access-key'] || headers['X-Access-Key']
  
  if (!ACCESS_SECRET) {
    return { valid: true, message: 'Sem chave configurada - modo desenvolvimento' }
  }
  
  if (!authHeader) {
    return { valid: false, message: 'Chave de acesso não fornecida' }
  }
  
  if (authHeader !== ACCESS_SECRET) {
    return { valid: false, message: 'Chave de acesso inválida' }
  }
  
  return { valid: true }
}

export function requireAuth(req) {
  const result = checkAuth(req)
  if (!result.valid) {
    throw new Error(result.message)
  }
}