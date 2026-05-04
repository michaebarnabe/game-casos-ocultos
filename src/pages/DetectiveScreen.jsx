import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button, Card, Badge, ProgressBar } from '../components/UI'
import Card3D from '../components/Card3D'
import SoundControl from '../components/SoundControl'
import { useState, useEffect } from 'react'
import noirBg from '../assets/noir-bg.png'
import { sfx } from '../utils/soundEngine'

export default function DetectiveScreen() {
  const { 
    caso, 
    rodada, 
    pistasReveladas, 
    eventoAtual,
    clearEventoAtual,
    proximaRodada,
    revelarPista,
    interrogarSuspeito,
    silencias,
    gameOver,
    vitoria,
    setScreen,
    tempoRestante,
    tick,
    togglePause,
    isPaused,
    setTempoRestante,
    fazerAcusacao
  } = useGameStore()
  
  const [mostrarSuspeitos, setMostrarSuspeitos] = useState(false)
  const [mostrarAcusar, setMostrarAcusar] = useState(false)
  const [feedbackAcusacao, setFeedbackAcusacao] = useState(null)
  const [resultadoInterrogatorio, setResultadoInterrogatorio] = useState(null)
  const [interrogatoriosRodada, setInterrogatoriosRodada] = useState(0)
  const [cardsVirados, setCardsVirados] = useState({})
  const [mostrarCenaCrime, setMostrarCenaCrime] = useState(true)
  const [mostrarDetalhesOcultos, setMostrarDetalhesOcultos] = useState(false)
  
  const [acusacao, setAcusacao] = useState({ culpado: '', local: '', objeto: '' })

  useEffect(() => {
    setInterrogatoriosRodada(0)
    setTempoRestante(300)
  }, [rodada, setTempoRestante])

  useEffect(() => {
    sfx.startAmbient()
    return () => sfx.stopAmbient()
  }, [])
  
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
    const suspeitoInfo = caso.suspeitos.find(s => s.id === suspeitoId)
    const interrogatorio = caso.interrogatorios.find(i => i.suspeitoId === suspeitoId)
    const nomeSuspeito = suspeitoInfo ? suspeitoInfo.nome : suspeitoId
    
    sfx.interrogation()

    if (interrogatorio && interrogatorio.atitude === 'se_nega') {
      setResultadoInterrogatorio({ 
        suspeito: nomeSuspeito, 
        mensagem: interrogatorio.mensagemNegativa || 'Não tenho nada a declarar.',
        icon: '🤐'
      })
      return
    }

    const resultadoReal = interrogarSuspeito(suspeitoId)
    
    setResultadoInterrogatorio({ 
      suspeito: nomeSuspeito, 
      pergunta: resultadoReal.pergunta,
      mensagem: resultadoReal.mensagem,
      icon: '💬'
    })
    
    setInterrogatoriosRodada(interrogatoriosRodada + 1)
  }

  const handleConfirmarAcusacao = () => {
    if (!acusacao.culpado || !acusacao.local || !acusacao.objeto) {
      sfx.notification()
      alert('Por favor, preencha todos os campos do relatório!')
      return
    }
    const result = fazerAcusacao(acusacao)
    setMostrarAcusar(false)

    if (!result.victory && !useGameStore.getState().gameOver) {
      sfx.wrong()
      setFeedbackAcusacao({
        titulo: 'Relatório Inconsistente',
        mensagem: `Suas deduções possuem ${result.acertos} acertos, mas não batem com todos os fatos registrados no dossiê.`,
        acertos: result.acertos
      })
    }
  }
  
  if (!caso) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-noir-black">
        <p className="text-white/40 uppercase tracking-widest text-xs">Nenhum caso ativo</p>
      </div>
    )
  }
  
  return (
    <div className="relative min-h-screen pb-32 bg-noir-black text-white selection:bg-noir-gold selection:text-noir-black">
      {/* Background with overlay */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${noirBg})` }}
      >
        <div className="absolute inset-0 bg-noir-black/90 backdrop-blur-[1px]" />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative z-10 max-w-2xl mx-auto"
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-30 pt-4 pb-2 px-6 backdrop-blur-md bg-noir-black/60 border-b border-noir-gold/20">
          <div className="flex flex-col gap-2">
            <div>
              <span className="text-[10px] text-noir-gold font-bold tracking-[0.3em] uppercase opacity-60">Modo Investigação Solo</span>
              <h1 className="text-base font-bold tracking-widest text-white leading-tight mt-1" style={{ fontFamily: 'var(--font-serif)' }}>
                {caso.titulo}
              </h1>
            </div>
            
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 bg-noir-black/80 border border-white/5 rounded-full px-3 py-1.5 shadow-inner">
                  <span className="text-xs text-white/40">⏳</span>
                  <span className={`text-sm font-mono font-bold ${tempoRestante <= 30 ? 'text-accent-red animate-pulse' : 'text-noir-gold'}`}>
                    {formatarTempo(tempoRestante)}
                  </span>
                  <button 
                    onClick={() => { sfx.click(); togglePause() }}
                    className="ml-1 w-5 h-5 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <span className="text-[8px]">{isPaused ? '▶' : '||'}</span>
                  </button>
                </div>
                <SoundControl />
              </div>
              <div className="bg-noir-gold text-noir-black text-[10px] font-black px-3 py-1.5 rounded-sm tracking-tighter">
                RODADA {rodada}
              </div>
            </div>
          </div>
          <div className="mt-3">
            <ProgressBar 
              current={rodada} 
              max={caso.rodadasMax} 
              variant="gold" 
              className="h-1 opacity-40"
            />
          </div>
        </div>

        <div className="p-6 space-y-8">
          {/* Resumo do Caso */}
          <section>
            <Card variant="glass" className="p-6 border-l-4 border-l-noir-gold/50">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-noir-gold mb-3">O Mistério</h3>
              <p className="text-sm leading-relaxed text-white/70 text-justify italic" style={{ fontFamily: 'var(--font-serif)' }}>
                "{caso.resumo}"
              </p>
            </Card>
          </section>

          {/* Cena do Crime */}
          {caso.cenaCrime && (
            <section>
              <Card variant="glass" className="overflow-hidden border border-white/5">
                <button
                  onClick={() => setMostrarCenaCrime(!mostrarCenaCrime)}
                  className="w-full p-4 flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg opacity-50 group-hover:opacity-100 transition-opacity">📍</span>
                    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/60 group-hover:text-noir-gold transition-colors">Cena do Crime</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-white/30 uppercase tracking-widest">{caso.local}</span>
                    <span className={`text-xs text-noir-gold transition-transform duration-300 ${mostrarCenaCrime ? 'rotate-180' : ''}`}>▼</span>
                  </div>
                </button>
                
                <AnimatePresence>
                  {mostrarCenaCrime && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-4 pb-4 overflow-hidden"
                    >
                      <div className="p-4 bg-noir-black/40 rounded border border-white/5">
                        {/* Imagem */}
                        {caso.imagemUrl && (
                          <div className="mb-6 space-y-3">
                            <div className="relative group overflow-hidden rounded-sm border border-noir-gold/20 aspect-video bg-noir-black flex items-center justify-center">
                              <img 
                                src={caso.imagemUrl}
                                alt="Cena do Crime"
                                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-noir-black/80 to-transparent pointer-events-none" />
                            </div>
                          </div>
                        )}

                        <p className="text-sm leading-relaxed text-white/60 mb-6 italic border-l-2 border-noir-gold/30 pl-4">
                          "{caso.cenaCrime.descricaoGeral}"
                        </p>
                        
                        <div className="pt-4 border-t border-white/5">
                          <button 
                            onClick={() => setMostrarDetalhesOcultos(!mostrarDetalhesOcultos)}
                            className="text-[10px] font-bold uppercase tracking-[0.2em] py-2 px-4 rounded border border-noir-gold/20 hover:bg-noir-gold/5 transition-all text-noir-gold"
                          >
                            {mostrarDetalhesOcultos ? 'Ocultar Pistas Locais' : '👁️ Investigar Detalhes'}
                          </button>
                          
                          {mostrarDetalhesOcultos && (
                            <motion.ul 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="space-y-3 mt-4"
                            >
                              {caso.cenaCrime.detalhesOcultos.map((detalhe, i) => (
                                <li key={i} className="text-xs flex gap-3 text-white/40 leading-relaxed">
                                  <span className="text-noir-gold/50">•</span> {detalhe}
                                </li>
                              ))}
                            </motion.ul>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </section>
          )}

          {/* Suspeitos Section */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-white/60">Interrogatórios</h3>
              </div>
              <Button 
                variant="ghost" 
                onClick={() => setMostrarSuspeitos(true)}
                className="!py-1.5 !px-4 text-[10px] !border-white/10"
              >
                INTERROGAR
              </Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {caso.suspeitos.map((s) => (
                <div 
                  key={s.id} 
                  className="px-3 py-2 rounded bg-noir-black/60 border border-white/5 text-[11px] text-white/40 font-medium tracking-wide flex items-center gap-2"
                >
                  <div className="w-1 h-1 rounded-full bg-white/20" />
                  {s.nome}
                </div>
              ))}
            </div>
          </section>

          {/* Pistas (The Cards) */}
          <section className="pt-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-noir-gold">Dossiê de Pistas</h3>
              <span className="text-[10px] font-bold text-white/20 tracking-[0.2em]">
                {pistasReveladas.length} / {caso.pistas.length} COLETADAS
              </span>
            </div>
            
            <div className="space-y-8">
              {caso.pistas.slice(0, pistasReveladas.length + 1).map((pista, idx) => (
                <motion.div
                  key={pista.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card3D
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
                    className={idx > pistasReveladas.length ? 'opacity-30 grayscale pointer-events-none' : ''}
                  >
                    <div className="h-full flex flex-col p-2">
                      <div className="flex items-center justify-between mb-6 pb-2 border-b border-noir-gold/20">
                        <span className="text-[11px] font-black uppercase tracking-[0.4em] text-noir-gold">Pista #{idx + 1}</span>
                        <div className="w-1.5 h-1.5 rounded-full bg-noir-gold shadow-[0_0_8px_rgba(184,155,114,0.6)]" />
                      </div>
                      <div className="flex-1 flex items-center justify-center">
                        <p className="text-xl sm:text-2xl leading-relaxed text-white/90 text-center px-4" style={{ fontFamily: 'var(--font-serif)' }}>
                          {pista.texto}
                        </p>
                      </div>
                    </div>
                  </Card3D>
                </motion.div>
              ))}
            </div>
          </section>
        </div>
        
        {/* Footer Actions */}
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-noir-black via-noir-black/95 to-transparent z-40">
          <div className="max-w-2xl mx-auto flex gap-4">
            <Button 
              variant="ghost" 
              onClick={() => setScreen('home')}
              className="flex-1 !border-white/10"
            >
              Interromper
              </Button>
            <Button 
              variant="noir" 
              onClick={() => setMostrarAcusar(true)}
              className="flex-[2] !shadow-2xl shadow-noir-gold/20"
            >
              RESOLVER CASO
            </Button>
          </div>
        </div>

        {/* Modals */}
        <AnimatePresence>
          {/* Suspeitos Modal */}
          {mostrarSuspeitos && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-noir-black/90 backdrop-blur-sm flex items-center justify-center p-6 z-[60]"
              onClick={() => setMostrarSuspeitos(false)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
              >
                <Card variant="glass" className="p-0 overflow-hidden">
                  <header className="p-6 border-b border-white/5 flex justify-between items-center">
                    <h3 className="font-bold text-noir-gold text-xs uppercase tracking-[0.3em]">Interrogar</h3>
                    <button onClick={() => setMostrarSuspeitos(false)} className="text-white/20 hover:text-white/60 transition-colors">✕</button>
                  </header>
                  <div className="p-4 space-y-2 max-h-[60vh] overflow-y-auto scrollbar-hide">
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
                          className={`w-full text-left p-4 rounded border transition-all flex items-center justify-between ${
                            silenciado 
                              ? 'bg-white/5 border-transparent opacity-40 cursor-not-allowed'
                              : 'bg-white/5 border-white/5 hover:border-noir-gold/40 hover:bg-white/10'
                          }`}
                        >
                          <div>
                            <span className="font-bold text-sm tracking-wide block mb-1">{s.nome}</span>
                            <span className="text-[10px] text-white/40 uppercase tracking-widest">{s.profissao}</span>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </Card>
              </motion.div>
            </motion.div>
          )}

          {/* Resultado Interrogatório */}
          {resultadoInterrogatorio && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-noir-black/95 backdrop-blur-md flex items-center justify-center p-6 z-[70]"
              onClick={() => setResultadoInterrogatorio(null)}
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="w-full max-w-sm text-center"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-6">
                  <div className="w-20 h-20 rounded-full bg-noir-gold/10 border border-noir-gold/20 flex items-center justify-center mx-auto mb-4">
                    <span className="text-4xl">{resultadoInterrogatorio.icon || '💬'}</span>
                  </div>
                  <h3 className="text-xl font-bold text-noir-gold mb-2">{resultadoInterrogatorio.suspeito}</h3>
                </div>
                
                <div className="space-y-4 mb-8">
                  {resultadoInterrogatorio.pergunta && (
                    <div className="text-left">
                      <span className="text-[10px] text-noir-gold/50 uppercase tracking-widest font-bold block mb-1">Interrogatório:</span>
                      <div className="p-3 bg-white/5 border border-white/10 rounded-lg">
                        <p className="text-xs text-white/80">
                          — {resultadoInterrogatorio.pergunta}
                        </p>
                      </div>
                    </div>
                  )}
                  
                  <div className="text-left">
                    <span className="text-[10px] text-noir-gold/50 uppercase tracking-widest font-bold block mb-1">Resposta:</span>
                    <Card variant="glass" className="p-5 relative overflow-hidden border-noir-gold/20">
                      <p className="text-sm leading-relaxed text-white/90 italic relative z-10">
                        "{resultadoInterrogatorio.mensagem}"
                      </p>
                    </Card>
                  </div>
                </div>
                
                <Button variant="noir" onClick={() => setResultadoInterrogatorio(null)} className="w-full">OK</Button>
              </motion.div>
            </motion.div>
          )}

          {/* Acusar Modal */}
          {mostrarAcusar && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-noir-black/98 backdrop-blur-xl flex items-center justify-center p-6 z-[100]"
              onClick={() => setMostrarAcusar(false)}
            >
              <motion.div 
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="w-full max-w-md space-y-8"
                onClick={e => e.stopPropagation()}
              >
                <header className="text-center">
                  <h2 className="text-2xl font-bold text-noir-gold mb-2" style={{ fontFamily: 'var(--font-serif)' }}>Relatório Final</h2>
                  <p className="text-white/40 text-[10px] uppercase tracking-widest">Preencha o veredito para fechar o caso</p>
                </header>

                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] text-white/40 uppercase tracking-widest block mb-2">Quem é o Culpado?</label>
                    <select 
                      className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-noir-gold outline-none"
                      value={acusacao.culpado}
                      onChange={e => setAcusacao({...acusacao, culpado: e.target.value})}
                    >
                      <option value="">Selecione um suspeito...</option>
                      {caso.suspeitos.map(s => <option key={s.id} value={s.nome}>{s.nome}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-white/40 uppercase tracking-widest block mb-2">Qual foi o Local?</label>
                    <select 
                      className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-noir-gold outline-none"
                      value={acusacao.local}
                      onChange={e => setAcusacao({...acusacao, local: e.target.value})}
                    >
                      <option value="">Selecione o local...</option>
                      {caso.locais.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-white/40 uppercase tracking-widest block mb-2">Qual foi a Arma/Objeto?</label>
                    <select 
                      className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-noir-gold outline-none"
                      value={acusacao.objeto}
                      onChange={e => setAcusacao({...acusacao, objeto: e.target.value})}
                    >
                      <option value="">Selecione o objeto...</option>
                      {caso.objetos.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button variant="ghost" className="flex-1" onClick={() => setMostrarAcusar(false)}>Cancelar</Button>
                  <Button variant="noir" className="flex-1" onClick={handleConfirmarAcusacao}>Confirmar</Button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Fim de Jogo */}
          {gameOver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onAnimationStart={() => vitoria ? sfx.victory() : sfx.defeat()}
              className="fixed inset-0 bg-noir-black z-[110] flex items-center justify-center p-6"
            >
              <div className="max-w-md w-full text-center space-y-8">
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`text-6xl ${vitoria ? 'text-green-500' : 'text-red-500'}`}
                >
                  {vitoria ? '🏆' : '💀'}
                </motion.div>
                
                <div>
                  <h2 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'var(--font-serif)' }}>
                    {vitoria ? 'Caso Encerrado' : 'Justiça Falhou'}
                  </h2>
                  <p className="text-white/40 uppercase tracking-[0.3em] text-[10px]">
                    {vitoria ? 'O culpado está atrás das grades' : 'O criminoso escapou pela noite'}
                  </p>
                </div>

                <Card variant="glass" className="p-6 text-left border-noir-gold/20">
                  <h4 className="text-noir-gold text-xs font-bold uppercase mb-4">A Verdade:</h4>
                  <div className="space-y-3 text-sm">
                    <p><span className="text-white/40">Culpado:</span> {caso.culpado}</p>
                    <p><span className="text-white/40">Local:</span> {caso.local}</p>
                    <p><span className="text-white/40">Objeto:</span> {caso.objeto}</p>
                    <p className="mt-4 italic text-white/60">"{caso.motivo}"</p>
                  </div>
                </Card>

                <Button variant="noir" className="w-full py-4" onClick={() => {
                  useGameStore.getState().resetGame()
                  setScreen('home')
                }}>
                  VOLTAR AO MENU
                </Button>
              </div>
            </motion.div>
          )}

          {/* Feedback de Acusação Errada (ainda com tentativas) */}
          {feedbackAcusacao && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-noir-black/95 backdrop-blur-md flex items-center justify-center p-6 z-[300]"
              onClick={() => setFeedbackAcusacao(null)}
            >
              <motion.div 
                initial={{ scale: 0.8 }} 
                animate={{ scale: 1 }} 
                className="w-full max-w-sm"
                onClick={e => e.stopPropagation()}
              >
                <Card variant="glass" className="p-8 text-center border-t-4 border-t-accent-red">
                  <span className="text-5xl block mb-6">🕵️‍♂️</span>
                  
                  <h3 className="font-bold text-lg mb-2 text-white uppercase tracking-[0.3em]">
                    {feedbackAcusacao.titulo}
                  </h3>
                  
                  <p className="text-sm leading-relaxed text-white/70 italic mb-8">
                    "{feedbackAcusacao.mensagem}"
                  </p>

                  <div className="flex justify-center gap-2 mb-8">
                    {[1, 2, 3].map(i => (
                      <div 
                        key={i} 
                        className={`w-3 h-3 rounded-full border ${
                          i <= feedbackAcusacao.acertos 
                            ? 'bg-noir-gold border-noir-gold shadow-[0_0_10px_rgba(184,155,114,0.5)]' 
                            : 'bg-white/5 border-white/20'
                        }`} 
                      />
                    ))}
                  </div>
                  
                  <Button
                    variant="noir"
                    onClick={() => setFeedbackAcusacao(null)}
                    className="w-full"
                  >
                    CONTINUAR INVESTIGANDO
                  </Button>
                </Card>
              </motion.div>
            </motion.div>
          )}

          {/* Eventos */}
          {eventoAtual && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-noir-black/95 backdrop-blur-md flex items-center justify-center p-6 z-[300]"
            >
              <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="w-full max-w-sm">
                <Card variant="glass" className="p-8 text-center border-t-4 border-t-noir-gold">
                  <h3 className="font-bold text-lg mb-4 text-noir-gold uppercase tracking-[0.3em]">REVELAÇÃO</h3>
                  <p className="text-sm leading-relaxed text-white/70 italic mb-8">"{eventoAtual.texto}"</p>
                  <Button variant="noir" onClick={clearEventoAtual} className="w-full">PROSSEGUIR</Button>
                </Card>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
