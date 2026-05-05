import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button, Card } from '../components/UI'
import { listarCasos, categorias } from '../cases'
import { gerarCasoDeepSeek } from '../utils/geradorAI'
import noirBg from '../assets/noir-bg.png'

export default function NewGameScreen() {
  const { criarNovoJogo, setScreen } = useGameStore()
  const [casoSelecionado, setCasoSelecionado] = useState(null)
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('todos')
  const [loading, setLoading] = useState(false)
  const [gerando, setGerando] = useState(false)
  const [gerandoStep, setGerandoStep] = useState('ai')
  const [gerandoPct, setGerandoPct] = useState(0)
  const [gerandoLog, setGerandoLog] = useState('Inicializando...')
  const [logHistory, setLogHistory] = useState([])
  const [casosFiltrados, setCasosFiltrados] = useState([])
  const [mostrarRoleModal, setMostrarRoleModal] = useState(false)
  
  const [availableCategorias, setAvailableCategorias] = useState(categorias)
  
  const loadCasos = useCallback(async () => {
    const casos = await listarCasos()
    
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

    const catsInCases = [...new Set(casos.map(c => c.categoria))].filter(Boolean)
    
    const dynamicCats = [
      { id: 'todos', nome: 'Todos', emoji: '🎭' },
      ...catsInCases.map(cat => ({
        id: cat,
        nome: cat.charAt(0).toUpperCase() + cat.slice(1).replace(/-/g, ' '),
        emoji: emojiMap[cat.toLowerCase()] || '📂'
      }))
    ]

    const uniqueDynamicCats = dynamicCats.filter((cat, index, self) =>
      index === self.findIndex((t) => t.id === cat.id)
    )

    setAvailableCategorias(uniqueDynamicCats)

    // Ordenar do mais recente para o mais antigo (ID maior primeiro)
    const casosOrdenados = [...casos].sort((a, b) => b.id.localeCompare(a.id))

    if (categoriaSelecionada === 'todos') {
      // Mostrar apenas o mais recente
      setCasosFiltrados(casosOrdenados.length > 0 ? [casosOrdenados[0]] : [])
    } else {
      setCasosFiltrados(casosOrdenados.filter(c => c.categoria === categoriaSelecionada))
    }
  }, [categoriaSelecionada])
  
  useEffect(() => {
    loadCasos()
  }, [loadCasos])

  const handleIniciar = async () => {
    if (!casoSelecionado) return
    setMostrarRoleModal(true)
  }

  const confirmarRole = async (role) => {
    setLoading(true)
    setMostrarRoleModal(false)
    await criarNovoJogo(casoSelecionado.id, role)
    setLoading(false)
  }
  
  const getNivelColor = (nivel) => {
    const colors = {
      facil: '#22C55E',
      medio: '#B89B72',
      dificil: '#F59E0B',
      extremo: '#DC2626'
    }
    return colors[nivel] || '#A3A3A3'
  }
  
  const handleGerarCaso = async () => {
    setGerando(true)
    setGerandoPct(0)
    setGerandoStep('ai')
    setGerandoLog('Inicializando...')
    setLogHistory(['Inicializando sistema de geração de casos...'])
    try {
      const casosExistentes = await listarCasos()
      const numero = casosExistentes.length + 1
      await gerarCasoDeepSeek(numero, (step, pct, log) => {
        setGerandoStep(step)
        setGerandoPct(pct)
        setGerandoLog(log)
        setLogHistory(prev => [...prev.slice(-6), `[${new Date().toLocaleTimeString()}] ${log}`])
      })
      // brief pause to show 100%
      await new Promise(r => setTimeout(r, 900))
      loadCasos()
    } catch (error) {
      console.error('Erro:', error)
      alert(`Erro: ${error.message || error.toString()}`)
    } finally {
      setGerando(false)
      setGerandoPct(0)
      setLogHistory([])
    }
  }
  
  return (
    <div className="relative min-h-screen p-6 pb-24 overflow-x-hidden bg-noir-black">
      {/* Background Image with Darker Overlay */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${noirBg})` }}
      >
        <div className="absolute inset-0 bg-noir-black/85 backdrop-blur-sm" />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative z-10 max-w-2xl mx-auto pb-52"
      >
        <header className="text-center mb-10">
          <motion.div
            initial={{ y: -20 }}
            animate={{ y: 0 }}
            className="inline-block border-b border-noir-gold/30 pb-2 px-8 mb-4"
          >
            <h2 
              className="text-3xl font-bold tracking-widest text-noir-gold"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              ARQUIVOS DE CASOS
            </h2>
          </motion.div>
          <p className="text-white/40 text-xs uppercase tracking-[0.2em]">
            Selecione um dossiê para iniciar a investigação
          </p>
        </header>
        
        {/* Category Tabs */}
        <div className="flex overflow-x-auto pb-4 mb-8 scrollbar-hide gap-3 justify-start md:justify-center">
          {availableCategorias.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setCategoriaSelecionada(cat.id)
                setCasoSelecionado(null)
              }}
              className={`flex-shrink-0 px-5 py-2 text-xs font-bold uppercase tracking-widest transition-all border-b-2 ${
                categoriaSelecionada === cat.id 
                  ? 'border-noir-gold text-noir-gold bg-noir-gold/5' 
                  : 'border-transparent text-white/40 hover:text-white/60'
              }`}
            >
              <span className="mr-2">{cat.emoji}</span>
              {cat.nome}
            </button>
          ))}
        </div>
        
        <div className="space-y-6">
          {casosFiltrados.length === 0 ? (
            <Card variant="glass" className="py-16 text-center">
              <p className="text-white/30 italic">
                Nenhum arquivo encontrado nesta categoria...
              </p>
            </Card>
          ) : (
            casosFiltrados.map((caso, index) => (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                key={caso.id}
              >
                <Card 
                  variant="glass"
                  onClick={() => setCasoSelecionado(caso)}
                  className={`group relative overflow-hidden transition-all duration-300 border-l-4 p-6 ${
                    casoSelecionado?.id === caso.id 
                      ? 'border-l-noir-gold bg-noir-gold/10 scale-[1.02]' 
                      : 'border-l-white/10 hover:border-l-noir-gold/50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="h-px flex-1 bg-white/5" />
                      </div>
                      <h3 
                        className="text-xl font-bold text-white mb-2"
                        style={{ fontFamily: 'var(--font-serif)' }}
                      >
                        {caso.titulo}
                      </h3>
                      <p className="text-sm text-white/50 leading-relaxed mb-4 line-clamp-2">
                        {caso.resumo}
                      </p>
                      
                      <div className="flex gap-4 items-center">
                        <div className="flex items-center gap-1">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getNivelColor(caso.nivel) }} />
                          <span className="text-[10px] uppercase tracking-tighter text-white/40 font-bold">
                            {caso.nivel}
                          </span>
                        </div>
                        <span className="text-[10px] uppercase tracking-tighter px-2 py-0.5 border border-white/10 text-white/40 rounded">
                          {caso.categoria}
                        </span>
                      </div>
                    </div>
                    
                    <div className="ml-4 pt-6">
                      <div className={`w-6 h-6 rounded-sm border transition-all duration-300 flex items-center justify-center ${
                        casoSelecionado?.id === caso.id 
                          ? 'bg-noir-gold border-noir-gold rotate-0' 
                          : 'border-white/20 rotate-45 group-hover:border-noir-gold/50'
                      }`}>
                        {casoSelecionado?.id === caso.id && (
                          <motion.span 
                            initial={{ scale: 0 }} 
                            animate={{ scale: 1 }}
                            className="text-noir-black text-xs font-bold"
                          >
                            ✓
                          </motion.span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Subtle Grain Texture Overlay */}
                  <div className="absolute inset-0 pointer-events-none opacity-[0.03] mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/asfalt-light.png')]" />
                </Card>
              </motion.div>
            ))
          )}
        </div>
        
        {/* Action Bar */}
        <div className="fixed bottom-0 left-0 right-0 z-20">
          {/* Glass blur layer — cards scroll behind this */}
          <div className="absolute inset-0 bg-gradient-to-t from-noir-black via-noir-black/95 to-transparent backdrop-blur-sm" />
          <div className="relative max-w-2xl mx-auto px-6 pt-6 pb-8 space-y-3">
            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={() => setScreen('home')}
                className="flex-1 !py-4 text-sm"
              >
                Voltar
              </Button>
              <Button
                variant="noir"
                onClick={handleIniciar}
                disabled={!casoSelecionado || loading}
                className="flex-[2] !py-4 text-sm"
              >
                {loading ? 'Preparando dossiê...' : 'Iniciar Investigação'}
              </Button>
            </div>
            
            <button
              onClick={handleGerarCaso}
              disabled={gerando}
              className="w-full py-3 text-[10px] uppercase tracking-[0.3em] text-white/30 hover:text-white/60 transition-colors border-t border-white/5"
            >
              {gerando ? 'Consultando Informante...' : 'Solicitar Novo Caso à Central (IA)'}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Role Selection Modal */}
      <AnimatePresence>
        {mostrarRoleModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-noir-black/95 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="max-w-sm w-full"
            >
              <div className="text-center mb-8">
                <div className="w-20 h-20 rounded-full bg-noir-gold/10 border border-noir-gold/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">🎭</span>
                </div>
                <h3 className="text-2xl font-bold text-noir-gold mb-2" style={{ fontFamily: 'var(--font-serif)' }}>Sua Função</h3>
                <p className="text-white/40 text-[10px] uppercase tracking-widest leading-relaxed">
                  Como você deseja participar desta investigação?
                </p>
              </div>

              <div className="space-y-4">
                <button
                  onClick={() => confirmarRole('mestre')}
                  className="w-full group relative overflow-hidden p-6 bg-white/5 border border-white/10 rounded-xl text-left hover:border-noir-gold/50 transition-all"
                >
                  <div className="relative z-10">
                    <h4 className="text-lg font-bold text-white mb-1">Mestre do Crime</h4>
                    <p className="text-xs text-white/40">Você conhece a verdade e guia os detetives.</p>
                  </div>
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 text-2xl opacity-20 group-hover:opacity-100 transition-opacity">👑</div>
                </button>

                <button
                  onClick={() => confirmarRole('detetive')}
                  className="w-full group relative overflow-hidden p-6 bg-white/5 border border-white/10 rounded-xl text-left hover:border-noir-gold/50 transition-all"
                >
                  <div className="relative z-10">
                    <h4 className="text-lg font-bold text-white mb-1">Detetive (Solo)</h4>
                    <p className="text-xs text-white/40">Descubra o culpado sem conhecer os segredos.</p>
                  </div>
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 text-2xl opacity-20 group-hover:opacity-100 transition-opacity">🔍</div>
                </button>
              </div>

              <Button
                variant="ghost"
                onClick={() => setMostrarRoleModal(false)}
                className="w-full mt-6 text-[10px] !border-transparent hover:text-white"
              >
                CANCELAR
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Case Generation Progress Overlay ─────────────────────────────── */}
      <AnimatePresence>
        {gerando && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-noir-black/97 backdrop-blur-md z-[200] flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full max-w-md"
            >
              {/* Header */}
              <div className="text-center mb-10">
                <motion.div
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-5xl mb-4"
                >
                  {gerandoStep === 'concluido' ? '✅' : gerandoStep === 'erro' ? '❌' : gerandoStep === 'imagem' ? '📷' : gerandoStep === 'salvando' ? '💾' : '🔍'}
                </motion.div>
                <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-noir-gold mb-2">
                  {gerandoStep === 'concluido' ? 'Caso Registrado' :
                   gerandoStep === 'imagem'    ? 'Fotografando Cena' :
                   gerandoStep === 'salvando'  ? 'Arquivando Dossiê' :
                   gerandoStep === 'erro'      ? 'Falha na Operação' :
                                                 'Consultando IA'}
                </h3>
                <p className="text-white/30 text-[10px] uppercase tracking-[0.2em]">
                  Caso Oculto — Sistema de Geração de Casos
                </p>
              </div>

              {/* Progress Bar */}
              <div className="mb-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] text-white/40 uppercase tracking-widest">Progresso</span>
                  <span className={`text-sm font-mono font-bold ${
                    gerandoStep === 'concluido' ? 'text-green-400' :
                    gerandoStep === 'erro'      ? 'text-red-400'   :
                    gerandoStep === 'imagem'    ? 'text-noir-gold' :
                                                  'text-blue-400'
                  }`}>
                    {Math.round(gerandoPct)}%
                  </span>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/10">
                  <motion.div
                    className={`h-full rounded-full ${
                      gerandoStep === 'concluido' ? 'bg-green-500' :
                      gerandoStep === 'erro'      ? 'bg-red-500'   :
                      gerandoStep === 'imagem'    ? 'bg-noir-gold' :
                      gerandoStep === 'salvando'  ? 'bg-emerald-400' :
                                                    'bg-blue-500'
                    }`}
                    animate={{ width: `${gerandoPct}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    style={{ width: `${gerandoPct}%` }}
                  />
                </div>
              </div>

              {/* Stage Indicators */}
              <div className="flex justify-between mb-8 px-1">
                {[
                  { key: 'ai',       label: 'IA',      icon: '🤖' },
                  { key: 'imagem',   label: 'Foto',    icon: '📷' },
                  { key: 'salvando', label: 'Arquivo', icon: '💾' },
                  { key: 'concluido',label: 'Pronto',  icon: '✅' },
                ].map(({ key, label, icon }) => {
                  const order = ['ai', 'imagem', 'salvando', 'concluido']
                  const currentIdx = order.indexOf(gerandoStep)
                  const stageIdx   = order.indexOf(key)
                  const isDone     = stageIdx < currentIdx
                  const isCurrent  = key === gerandoStep
                  return (
                    <div key={key} className="flex flex-col items-center gap-1">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs border transition-all ${
                        isDone    ? 'bg-green-500/20 border-green-500 text-green-400' :
                        isCurrent ? 'bg-noir-gold/20 border-noir-gold text-noir-gold animate-pulse' :
                                    'bg-white/5 border-white/10 text-white/20'
                      }`}>
                        {isDone ? '✓' : icon}
                      </div>
                      <span className={`text-[9px] uppercase tracking-wider ${
                        isCurrent ? 'text-noir-gold' : isDone ? 'text-green-400' : 'text-white/20'
                      }`}>{label}</span>
                    </div>
                  )
                })}
              </div>

              {/* Live Log Terminal */}
              <div className="bg-black/60 border border-white/10 rounded-lg p-4 font-mono">
                <div className="text-[9px] text-white/30 uppercase tracking-widest mb-3 border-b border-white/5 pb-2">
                  ▸ Log do Sistema
                </div>
                <div className="space-y-1.5 min-h-[80px]">
                  {logHistory.map((line, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: i === logHistory.length - 1 ? 1 : 0.35 }}
                      className={`text-[10px] leading-relaxed ${
                        i === logHistory.length - 1 ? 'text-noir-gold' : 'text-white/30'
                      }`}
                    >
                      {line}
                    </motion.p>
                  ))}
                  {gerandoStep !== 'concluido' && gerandoStep !== 'erro' && (
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.8, repeat: Infinity }}
                      className="inline-block w-1.5 h-3 bg-noir-gold ml-1 align-middle"
                    />
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  )
}