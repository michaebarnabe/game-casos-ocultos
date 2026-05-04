const ACCESS_SECRET = process.env.ACCESS_SECRET

export function checkAuth(req) {
  const authHeader = req.headers.get('x-access-key') || req.headers['x-access-key']
  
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