import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button } from '../components/UI'
import { listarCasos, categorias } from '../cases'
import { gerarCasoDeepSeek } from '../utils/geradorAI'

export default function NewGameScreen() {
  const { criarNovoJogo } = useGameStore()
  const [casoSelecionado, setCasoSelecionado] = useState(null)
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('todos')
  const [loading, setLoading] = useState(false)
  const [gerando, setGerando] = useState(false)
  const [casosFiltrados, setCasosFiltrados] = useState([])
  
  const [availableCategorias, setAvailableCategorias] = useState(categorias)
  
  useEffect(() => {
    async function loadCasos() {
      const casos = await listarCasos()
      
      // Mapeamento de emojis para categorias comuns e novas
      const emojiMap = {
        todos: '🎭',
        assassinato: '🔪',
        sequestro: '🔐',
        roubo: '💎',
        misterio: '❓',
        engano: '🎭',
        terror: '👻',
        espionagem: '🕵️‍♂️',
        'crime-financeiro': '💰',
        cybercrime: '💻',
        politica: '🏛️',
        vinganca: '🔥'
      }

      // Coletar categorias únicas presentes nos casos
      const catsInCases = [...new Set(casos.map(c => c.categoria))].filter(Boolean)
      
      const dynamicCats = [
        { id: 'todos', nome: 'Todos', emoji: '🎭' },
        ...catsInCases.map(cat => ({
          id: cat,
          nome: cat.charAt(0).toUpperCase() + cat.slice(1).replace(/-/g, ' '),
          emoji: emojiMap[cat.toLowerCase()] || '📂'
        }))
      ]

      // Evitar duplicatas se a categoria já estiver na lista fixa
      const uniqueDynamicCats = dynamicCats.filter((cat, index, self) =>
        index === self.findIndex((t) => t.id === cat.id)
      )

      setAvailableCategorias(uniqueDynamicCats)

      // Filtrar casos: só exibe se uma categoria específica for selecionada
      if (categoriaSelecionada === 'todos') {
        setCasosFiltrados([]) // Não mostra nada por padrão
      } else {
        setCasosFiltrados(casos.filter(c => c.categoria === categoriaSelecionada))
      }
    }
    loadCasos()
  }, [categoriaSelecionada])

  
  const handleIniciar = async () => {
    if (!casoSelecionado) return
    
    setLoading(true)
    await criarNovoJogo(casoSelecionado.id)
    setLoading(false)
  }
  
  const getNivelColor = (nivel) => {
    const colors = {
      facil: '#22C55E',
      medio: '#D4AF37',
      dificil: '#F59E0B',
      extremo: '#DC2626'
    }
    return colors[nivel] || '#A3A3A3'
  }
  
const handleGerarCaso = async () => {
    setGerando(true)
    try {
      const casosExistentes = await listarCasos()
      const numero = casosExistentes.length + 1
      await gerarCasoDeepSeek(numero)
      
      const casosAtualizados = await listarCasos()
      setCasosFiltrados(casosAtualizados)
    } catch (error) {
      console.error('Erro completo:', error)
      alert(`Erro: ${error.message || error.toString()}`)
    } finally {
      setGerando(false)
    }
  }
  
  return (
    <div className="min-h-screen p-6 pb-24">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <h2 className="text-2xl font-bold text-center mb-2" style={{ fontFamily: 'Poppins', color: '#bf9b30' }}>
          NOVO JOGO
        </h2>
        <p className="text-text-secondary text-center mb-6" style={{ fontFamily: 'Poppins' }}>
          Selecione um caso para investigar
        </p>
        
        <div className="flex flex-wrap gap-2 mb-6 justify-center">
          {availableCategorias.map((cat) => (

            <button
              key={cat.id}
              onClick={() => {
                setCategoriaSelecionada(cat.id)
                setCasoSelecionado(null)
              }}
              className={`px-4 py-2 rounded-full font-medium transition-all`}
              style={{ 
                fontFamily: 'Poppins',
                backgroundColor: categoriaSelecionada === cat.id ? '#bf9b30' : '#1a1a1a',
                color: categoriaSelecionada === cat.id ? '#000' : '#a0a0a0',
                border: '2px solid #5d4a1b'
              }}
            >
              <span>{cat.emoji}</span> {cat.nome}
            </button>
          ))}
        </div>
        
        <div className="space-y-4">
          {casosFiltrados.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-2xl border-2 border-dashed border-[#5d4a1b]" style={{ backgroundColor: '#0a0a0a50' }}>
              <p className="text-text-secondary" style={{ fontFamily: 'Poppins' }}>
                {categoriaSelecionada === 'todos' 
                  ? '🔍 Selecione uma categoria acima para listar os casos disponíveis'
                  : '📂 Nenhum caso encontrado nesta categoria'}
              </p>
            </div>
          ) : (
            casosFiltrados.map((caso) => (
              <div 
                key={caso.id}
                className={`p-4 rounded-xl cursor-pointer transition-all`}
                style={{ 
                  fontFamily: 'Poppins',
                  backgroundColor: '#0a0a0a',
                  border: casoSelecionado?.id === caso.id ? '3px solid #bf9b30' : '2px solid #5d4a1b',
                  opacity: casoSelecionado?.id === caso.id ? 1 : 0.8
                }}
                onClick={() => setCasoSelecionado(caso)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg mb-1" style={{ color: '#f5f5f5' }}>
                      {caso.titulo}
                    </h3>
                    <p className="text-sm mb-3" style={{ color: '#a0a0a0' }}>
                      {caso.resumo}
                    </p>
                    <div className="flex gap-2">
                      <span 
                        className="text-xs px-2 py-1 rounded font-medium"
                        style={{ backgroundColor: '#5d4a1b', color: '#bf9b30' }}
                      >
                        {caso.categoria}
                      </span>
                      <span 
                        className="text-xs px-2 py-1 rounded font-medium"
                        style={{ backgroundColor: getNivelColor(caso.nivel) + '20', color: getNivelColor(caso.nivel) }}
                      >
                        {caso.nivel}
                      </span>
                    </div>
                  </div>
                  <div className={`w-8 h-8 rounded-full border-2 ml-4 flex items-center justify-center ${
                    casoSelecionado?.id === caso.id 
                      ? 'bg-accent-gold border-accent-gold' 
                      : 'border-gray-600'
                  }`}>
                    {casoSelecionado?.id === caso.id && (
                      <span style={{ color: '#000' }}>✓</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        
        <div className="mt-8 space-y-3">
          <Button
            onClick={handleIniciar}
            disabled={!casoSelecionado || loading}
            className="w-full"
            style={{ fontFamily: 'Poppins' }}
          >
            {loading ? 'Carregando...' : 'Iniciar Investigação'}
          </Button>
          
          <Button
            variant="secondary"
            onClick={() => useGameStore.getState().setScreen('home')}
            className="w-full"
            style={{ fontFamily: 'Poppins' }}
          >
            Voltar
          </Button>
          
          <div className="mt-4 pt-4 border-t border-gray-700">
            <Button
              onClick={handleGerarCaso}
              disabled={gerando}
              className="w-full"
              style={{ 
                fontFamily: 'Poppins',
                backgroundColor: '#991B1B'
              }}
            >
              {gerando ? 'Gerando caso com IA...' : '🤖 Gerar Novo Caso com IA'}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}