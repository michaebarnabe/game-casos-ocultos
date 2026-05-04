const ACCESS_SECRET = import.meta.env.VITE_ACCESS_SECRET || ''

const categorias = [
  { id: 'todos', nome: 'Todos', emoji: '🎭' },
  { id: 'assassinato', nome: 'Assassinato', emoji: '🔪' },
  { id: 'sequestro', nome: 'Sequestro', emoji: '🔐' },
  { id: 'roubo', nome: 'Roubo', emoji: '💎' },
  { id: 'misterio', nome: 'Mistério', emoji: '❓' },
  { id: 'engano', nome: 'Engano', emoji: '🎭' },
]

let casosCache = null

export async function fetchCasos() {
  if (casosCache) return casosCache
  
  try {
    const response = await fetch('/api/listar-casos', {
      headers: { 'x-access-key': ACCESS_SECRET }
    })
    if (!response.ok) throw new Error('Falha ao buscar casos')
    casosCache = await response.json()
    return casosCache
  } catch (error) {
    console.error('Erro ao buscar casos do R2:', error)
    return []
  }
}

export async function listarCasos(categoria = 'todos') {
  const casos = await fetchCasos()
  
  if (categoria === 'todos') {
    return casos.map(caso => ({
      id: caso.id,
      titulo: caso.titulo,
      categoria: caso.categoria,
      nivel: caso.nivel,
      resumo: caso.resumo
    }))
  }
  
  return casos
    .filter(c => c.categoria === categoria)
    .map(caso => ({
      id: caso.id,
      titulo: caso.titulo,
      categoria: caso.categoria,
      nivel: caso.nivel,
      resumo: caso.resumo
    }))
}

export async function carregarCaso(id) {
  const casos = await fetchCasos()
  return casos.find(c => c.id === id) || null
}

export { categorias }