const casosModules = import.meta.glob('./*.json', { eager: true })

const todosOsCasos = Object.values(casosModules)
  .map(m => m.default || m)
  .filter(c => c && c.id)
  .sort((a, b) => a.id.localeCompare(b.id))

const categorias = [
  { id: 'todos', nome: 'Todos', emoji: '🎭' },
  { id: 'assassinato', nome: 'Assassinato', emoji: '🔪' },
  { id: 'sequestro', nome: 'Sequestro', emoji: '🔐' },
  { id: 'roubo', nome: 'Roubo', emoji: '💎' },
  { id: 'misterio', nome: 'Mistério', emoji: '❓' },
  { id: 'engano', nome: 'Engano', emoji: '🎭' },
]

export const casosDisponiveis = todosOsCasos.map(caso => ({
  id: caso.id,
  titulo: caso.titulo,
  categoria: caso.categoria,
  nivel: caso.nivel,
  resumo: caso.resumo
}))

export function carregarCaso(id) {
  return todosOsCasos.find(c => c.id === id) || null
}

export function listarCasos(categoria = 'todos') {
  if (categoria === 'todos') {
    return casosDisponiveis
  }
  return casosDisponiveis.filter(c => c.categoria === categoria)
}

export { categorias }