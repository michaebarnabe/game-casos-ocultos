import caso1 from './caso1-mansao-serra.json'
import caso2 from './caso2-a-noiva-sumir-ao-amanhecer.json'
import caso3 from './caso3-o-cofre-vazio-da-rua-das-palmeiras.json'
import caso4 from './caso4-silencio-na-ala-norte.json'
import caso5 from './caso5-hotel.json'
import caso6 from './caso6-misterio-da-biblioteca-abandonada.json'
import caso7 from './caso7-misterio-da-biblioteca-abandonada-2.json'


const categorias = [
  { id: 'todos', nome: 'Todos', emoji: '🎭' },
  { id: 'assassinato', nome: 'Assassinato', emoji: '🔪' },
  { id: 'sequestro', nome: 'Sequestro', emoji: '🔐' },
  { id: 'roubo', nome: 'Roubo', emoji: '💎' },
  { id: 'misterio', nome: 'Mistério', emoji: '❓' },
  { id: 'engano', nome: 'Engano', emoji: '🎭' },
]

const todosOsCasos = [caso1, caso2, caso3, caso4, caso5, caso6, caso7].filter(c => c && c.id)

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