import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button, Card, Badge, ProgressBar } from '../components/UI'
import Card3D from '../components/Card3D'
import { useState, useEffect } from 'react'

export default function MestreScreen() {
  const { 
    caso, 
    rodada, 
    pistasReveladas, 
    eventoAtual,
    clearEventoAtual,
    proximaRodada,
    revelarPista,
    penalizarGrupo,
    revelarSolucao,
    interrogarSuspeito,
    silencias,
    gameOver,
    setScreen,
    tempoRestante,
    tick,
    togglePause,
    isPaused,
    setTempoRestante
  } = useGameStore()
  
  const [mostrarSegredo, setMostrarSegredo] = useState(true)
  const [mostrarSuspeitos, setMostrarSuspeitos] = useState(false)
  const [mostrarAcusar, setMostrarAcusar] = useState(false)
  const [resultadoInterrogatorio, setResultadoInterrogatorio] = useState(null)
  const [resultadoAcusacao, setResultadoAcusacao] = useState(null)
  const [interrogatoriosRodada, setInterrogatoriosRodada] = useState(0)
  const [cardsVirados, setCardsVirados] = useState({})
  const [mostrarCenaCrime, setMostrarCenaCrime] = useState(false)
  const [mostrarDetalhesOcultos, setMostrarDetalhesOcultos] = useState(false)
  
  useEffect(() => {
    setInterrogatoriosRodada(0)
    setTempoRestante(300)
  }, [rodada, setTempoRestante])
  
  useEffect(() => {
    if (gameOver || isPaused) return
    
    const timer = setInterval(() => {
      tick()
    }, 1000)
    
    return () => clearInterval(timer)
  }, [gameOver, rodada, isPaused, tick])
  
  const formatarTempo = (segundos) => {
    const mins = Math.floor(segundos / 60)
    const secs = segundos % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }
  
  const handleInterrogar = (suspeitoId) => {
    if (interrogatoriosRodada >= 2) {
      setResultadoInterrogatorio({ 
        suspeito: 'Limite atingido', 
        mensagem: 'Máximo de 2 interrogatórios por rodada!',
        icon: '⚠️'
      })
      return
    }
    const suspeitoInfo = caso.suspeitos.find(s => s.id === suspeitoId)
    const nomeSuspeito = suspeitoInfo ? suspeitoInfo.nome : suspeitoId
    const resultado = interrogarSuspeito(suspeitoId)
    setResultadoInterrogatorio({ suspeito: nomeSuspeito, ...resultado })
    setInterrogatoriosRodada(interrogatoriosRodada + 1)
  }
  
  const closeResultado = () => {
    setResultadoInterrogatorio(null)
  }
  
  if (!caso) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-text-secondary">Nenhum caso ativo</p>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen p-4 pb-28">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="sticky top-0 z-10 bg-bg-primary pt-3 pb-3 -mx-4 px-4 border-b-2" style={{ borderColor: '#5d4a1b' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🎭</span>
              <span className="font-bold text-lg" style={{ color: '#bf9b30', fontFamily: 'Poppins' }}>CASO OCULTO</span>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={togglePause}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-bg-tertiary hover:bg-bg-secondary transition-colors"
                title={isPaused ? "Retomar" : "Pausar"}
              >
                {isPaused ? '▶️' : '⏸️'}
              </button>
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${tempoRestante <= 10 ? 'bg-accent-red/20' : 'bg-bg-tertiary'} ${isPaused ? 'opacity-50' : ''}`}>
                <span className="text-lg">⏱</span>
                <span className={`font-bold ${tempoRestante <= 15 ? 'text-accent-red' : 'text-text-primary'}`}>
                  {formatarTempo(tempoRestante)}
                </span>
              </div>
              <Badge variant="red">RODADA {rodada}</Badge>
            </div>
          </div>
        </div>
        
        <ProgressBar 
          current={rodada} 
          max={caso.rodadasMax} 
          variant="gold" 
        />
        
        <div className="mt-4 p-4 rounded-xl" style={{ backgroundColor: '#0a0a0a', border: '2px solid #5d4a1b' }}>
          <h3 className="font-bold text-sm uppercase mb-2" style={{ color: '#bf9b30', fontFamily: 'Poppins' }}>
            Resumo do Caso
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: '#d0d0d0', fontFamily: 'Poppins' }}>
            {caso.resumo}
          </p>
        </div>

        {caso.cenaCrime && (
          <div className="mt-4 p-4 rounded-xl" style={{ backgroundColor: '#0a0a0a', border: '2px solid #bf9b30' }}>
            <button
              onClick={() => setMostrarCenaCrime(!mostrarCenaCrime)}
              className="w-full flex items-center justify-between"
            >
              <h3 className="font-bold text-sm uppercase" style={{ color: '#bf9b30', fontFamily: 'Poppins' }}>
                {mostrarCenaCrime ? '▼' : '▶'} Descrição da Cena
              </h3>
              <span className="text-xs" style={{ color: '#bf9b30' }}>📍 Local: {caso.local}</span>
            </button>
            
            <AnimatePresence>
              {mostrarCenaCrime && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mt-3 overflow-hidden"
                >
                  <p className="text-sm leading-relaxed italic border-l-4 border-[#bf9b30] pl-3 py-1 mb-4" style={{ color: '#e0e0e0', fontFamily: 'Poppins', backgroundColor: '#ffffff05' }}>
                    "{caso.cenaCrime.descricaoGeral}"
                  </p>
                  
                  <div className="pt-3 border-t border-[#262626]">
                    <button 
                      onClick={() => setMostrarDetalhesOcultos(!mostrarDetalhesOcultos)}
                      className="text-xs font-bold uppercase py-1 px-3 rounded-full border border-[#bf9b30] mb-3 transition-colors hover:bg-[#bf9b30] hover:text-black"
                      style={{ color: '#bf9b30' }}
                    >
                      {mostrarDetalhesOcultos ? 'Esconder Detalhes Ocultos' : '👁️ Ver Detalhes Ocultos (Investigação)'}
                    </button>
                    
                    {mostrarDetalhesOcultos && (
                      <ul className="space-y-2 mt-2">
                        {caso.cenaCrime.detalhesOcultos.map((detalhe, i) => (
                          <li key={i} className="text-xs flex gap-2" style={{ color: '#a0a0a0' }}>
                            <span style={{ color: '#bf9b30' }}>•</span> {detalhe}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
        
        <div className="mt-4 p-4 rounded-xl" style={{ backgroundColor: '#0a0a0a', border: '2px solid #5d4a1b' }}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm uppercase" style={{ color: '#bf9b30', fontFamily: 'Poppins' }}>
                Suspeitos
              </h3>
              <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: '#5d4a1b', color: '#bf9b30' }}>
                {2 - interrogatoriosRodada}/2
              </span>
            </div>
            <Button 
              variant="secondary" 
              onClick={() => setMostrarSuspeitos(true)}
              disabled={interrogatoriosRodada >= 2}
              className="text-xs py-1 px-3"
              style={{ fontFamily: 'Poppins' }}
            >
              Interrogar
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {caso.suspeitos.map((s) => (
              <span 
                key={s.id} 
                className="text-xs px-3 py-1.5 rounded-lg"
                style={{ backgroundColor: '#1a1a1a', color: '#a0a0a0', fontFamily: 'Poppins' }}
              >
                {s.nome}
              </span>
            ))}
          </div>
        </div>
        
        <div className="mt-4 p-4 rounded-xl" style={{ backgroundColor: '#0a0a0a', border: '2px solid #991B1B' }}>
          <button
            onClick={() => setMostrarSegredo(!mostrarSegredo)}
            className="w-full flex items-center justify-between"
          >
            <span className="font-bold text-sm uppercase" style={{ color: '#DC2626', fontFamily: 'Poppins' }}>
              {mostrarSegredo ? '▼' : '▶'} Segredo do Caso
            </span>
          </button>
          
          <AnimatePresence>
            {mostrarSegredo && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-4 space-y-3"
              >
                <div className="flex justify-between items-center py-2 border-b" style={{ borderColor: '#262626' }}>
                  <span className="text-sm" style={{ color: '#a0a0a0' }}>Crime:</span>
                  <span className="font-medium capitalize" style={{ color: '#f5f5f5' }}>{caso.crime}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b" style={{ borderColor: '#262626' }}>
                  <span className="text-sm" style={{ color: '#a0a0a0' }}>Culpado:</span>
                  <span className="font-bold" style={{ color: '#DC2626' }}>{caso.culpado}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b" style={{ borderColor: '#262626' }}>
                  <span className="text-sm" style={{ color: '#a0a0a0' }}>Local:</span>
                  <span className="font-medium" style={{ color: '#f5f5f5' }}>{caso.local}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b" style={{ borderColor: '#262626' }}>
                  <span className="text-sm" style={{ color: '#a0a0a0' }}>Objeto:</span>
                  <span className="font-medium" style={{ color: '#f5f5f5' }}>{caso.objeto}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm" style={{ color: '#a0a0a0' }}>Motivo:</span>
                  <span className="font-medium text-sm" style={{ color: '#f5f5f5' }}>{caso.motivo}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <div className="mt-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-accent-gold uppercase text-sm">
              Pistas
            </h3>
            <span className="text-xs" style={{ color: '#5d4a1b' }}>
              {pistasReveladas.length}/{caso.pistas.length}
            </span>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {caso.pistas.slice(0, pistasReveladas.length + 1).map((pista, idx) => (
              <Card3D
                key={pista.id}
                isFlipped={cardsVirados[pista.id] || idx < pistasReveladas.length}
                onFlip={() => {
                  if (!cardsVirados[pista.id] && idx === pistasReveladas.length) {
                    revelarPista()
                    setTimeout(() => {
                      if (rodada < caso.rodadasMax) {
                        proximaRodada()
                      }
                    }, 500)
                  }
                  setCardsVirados(prev => ({
                    ...prev,
                    [pista.id]: !prev[pista.id]
                  }))
                }}
                className={idx > pistasReveladas.length ? 'opacity-40' : ''}
              >
                <div className="h-full flex flex-col justify-center">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-lg font-bold uppercase tracking-wider" style={{ color: '#bf9b30', fontFamily: 'Poppins' }}>
                      🔍 PISTA {idx + 1}
                    </span>
                    <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ backgroundColor: '#5d4a1b', color: '#bf9b30' }}>
                      {idx < pistasReveladas.length ? 'Revelada' : 'Toque para revelar'}
                    </span>
                  </div>
                  <p className="text-xl leading-relaxed flex-1" style={{ color: '#f5f5f5', fontFamily: 'Poppins', fontWeight: '300' }}>
                    {pista.texto}
                  </p>
                </div>
              </Card3D>
            ))}
          </div>
        </div>
        
        <div className="mt-4">
          <p className="text-xs text-text-secondary text-center mb-3">
            Clique em um card para revelar a pista e avançar a rodada
          </p>
        </div>
        
        <div className="mt-2 grid grid-cols-1 gap-2">
          <Button 
            variant="secondary" 
            onClick={() => setMostrarAcusar(true)}
            className="w-full"
          >
            Indicar Culpado
          </Button>
        </div>
        
        {gameOver && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mt-4"
          >
            <Card className="text-center border-accent-red">
              <h3 className="text-xl font-bold text-accent-red mb-2">
                FIM DE JOGO
              </h3>
              <Button
                onClick={() => {
                  useGameStore.getState().resetGame()
                  setScreen('home')
                }}
                className="w-full"
              >
                Novo Jogo
              </Button>
            </Card>
          </motion.div>
        )}
      </motion.div>
      
      <AnimatePresence>
        {mostrarSuspeitos && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
            onClick={() => setMostrarSuspeitos(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-bg-secondary rounded-lg p-4 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-bold text-accent-gold text-lg mb-4">
                Interrogar Suspeitos
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {caso.suspeitos.map((s) => {
                  const silenciado = silencias.includes(s.id)
                  return (
                    <button
                      key={s.id}
                      onClick={() => {
                        handleInterrogar(s.id)
                        setMostrarSuspeitos(false)
                      }}
                      disabled={silenciado}
                      className={`w-full text-left p-3 rounded-lg transition-all ${
                        silenciado 
                          ? 'bg-bg-tertiary opacity-50 cursor-not-allowed'
                          : 'bg-bg-tertiary hover:bg-bg-primary'
                      }`}
                    >
                      <span className="font-medium">{s.nome}</span>
                      <span className="block text-xs text-text-secondary">{s.profissao}</span>
                      {silenciado && (
                        <span className="block text-xs text-accent-red mt-1">
                          Já interrogado
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
              <Button
                variant="secondary"
                onClick={() => setMostrarSuspeitos(false)}
                className="w-full mt-4"
              >
                Fechar
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {resultadoInterrogatorio && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
            onClick={closeResultado}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-bg-secondary rounded-lg p-4 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center mb-4">
                <span className="text-4xl">
                  {resultadoInterrogatorio.icon || '💬'}
                </span>
              </div>
              <h3 className="font-bold text-accent-gold text-lg mb-2 text-center">
                {resultadoInterrogatorio.suspeito}
              </h3>
              {resultadoInterrogatorio.pergunta && (
                <div className="mb-3 p-2 rounded bg-bg-tertiary">
                  <p className="text-xs text-text-secondary mb-1">Pergunta:</p>
                  <p className="text-sm text-text-primary">{resultadoInterrogatorio.pergunta}</p>
                </div>
              )}
              <p className="text-text-secondary text-center">
                {resultadoInterrogatorio.mensagem}
              </p>
              <Button
                onClick={closeResultado}
                className="w-full mt-4"
              >
                OK
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {mostrarAcusar && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
            onClick={() => setMostrarAcusar(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-bg-secondary rounded-lg p-4 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-bold text-accent-red text-lg mb-2 text-center">
                ⚠ Indicar Culpado
              </h3>
              <p className="text-text-secondary text-sm text-center mb-4">
                Se errar, o jogo termina automaticamente!
              </p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {caso.suspeitos.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      const resultado = useGameStore.getState().indicarCulpado(s.id)
                      setMostrarAcusar(false)
                      setTimeout(() => {
                        setResultadoAcusacao({
                          correto: resultado.correto,
                          suspeito: s.nome,
                          culpado: caso.culpado
                        })
                      }, 300)
                    }}
                    className="w-full text-left p-3 rounded-lg bg-bg-tertiary hover:bg-accent-red/20 transition-all"
                  >
                    <span className="font-medium">{s.nome}</span>
                    <span className="block text-xs text-text-secondary">{s.profissao}</span>
                  </button>
                ))}
              </div>
              <Button
                variant="secondary"
                onClick={() => setMostrarAcusar(false)}
                className="w-full mt-4"
              >
                Cancelar
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {resultadoAcusacao && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-bg-secondary rounded-lg p-6 w-full max-w-sm text-center"
            >
              <span className="text-6xl block mb-4">
                {resultadoAcusacao.correto ? '🎉' : '💀'}
              </span>
              <h3 className={`font-bold text-2xl mb-2 ${
                resultadoAcusacao.correto ? 'text-success' : 'text-accent-red'
              }`}>
                {resultadoAcusacao.correto ? 'ACERTOU!' : 'ERROU!'}
              </h3>
              <p className="text-text-secondary mb-4">
                {resultadoAcusacao.correto 
                  ? `O culpado era ${resultadoAcusacao.suspeito}!`
                  : `O verdadeiro culpado era ${resultadoAcusacao.culpado}!`
                }
              </p>
              <Button
                onClick={() => setResultadoAcusacao(null)}
                className="w-full"
              >
                {resultadoAcusacao.correto ? 'Caso Resolvido!' : 'Fim de Jogo'}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {eventoAtual && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              className="rounded-2xl p-6 w-full max-w-md text-center"
              style={{ 
                backgroundColor: '#0a0a0a', 
                border: '3px solid #bf9b30',
                boxShadow: '0 0 40px rgba(191, 155, 48, 0.3)'
              }}
            >
              <span className="text-5xl block mb-4">
                {eventoAtual.tipo === 'testemunha_mentiu' ? '👻' : 
                 eventoAtual.tipo === 'documento_apareceu' ? '📜' : '💥'}
              </span>
              
              <h3 className="font-bold text-xl mb-2" style={{ color: '#bf9b30', fontFamily: 'Poppins' }}>
                {eventoAtual.tipo === 'testemunha_mentiu' ? 'TESTEMUNHA MENTIU!' : 
                 eventoAtual.tipo === 'documento_apareceu' ? 'DOCUMENTO APARECEU!' : 'REVELAÇÃO CHOCANTE!'}
              </h3>
              
              <p className="text-lg mb-6" style={{ color: '#d0d0d0', fontFamily: 'Poppins' }}>
                {eventoAtual.texto}
              </p>
              
              <Button
                onClick={clearEventoAtual}
                className="w-full"
                style={{ fontFamily: 'Poppins' }}
              >
                Continuar
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}