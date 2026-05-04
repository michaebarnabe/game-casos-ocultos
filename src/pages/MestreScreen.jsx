import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button, Card, Badge, ProgressBar } from '../components/UI'
import Card3D from '../components/Card3D'
import SoundControl from '../components/SoundControl'
import { useState, useEffect } from 'react'
import noirBg from '../assets/noir-bg.png'
import { sfx } from '../utils/soundEngine'

export default function MestreScreen() {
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

  // Start ambient on mount (will only play after first user interaction)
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
        mensagem: interrogatorio.mensagemNegativa || 'Não tenho nada a declarar para a polícia.',
        icon: '🤐'
      })
      return
    }

    const resultado = interrogarSuspeito(suspeitoId)
    setResultadoInterrogatorio({ suspeito: nomeSuspeito, ...resultado })
    setInterrogatoriosRodada(interrogatoriosRodada + 1)
  }
  
  const closeResultado = () => {
    setResultadoInterrogatorio(null)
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
              <span className="text-[10px] text-noir-gold font-bold tracking-[0.3em] uppercase opacity-60">Agência de Investigação</span>
              <h1 className="text-base font-bold tracking-widest text-white leading-tight mt-1" style={{ fontFamily: 'var(--font-serif)' }}>
                {caso.titulo || 'CASO OCULTO'}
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
              <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-noir-gold mb-3">Relatório Inicial</h3>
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
                    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/60 group-hover:text-noir-gold transition-colors">Descrição da Cena</h3>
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
                        {/* Imagem vinda do R2 (via Proxy) */}
                        {caso.imagemUrl && (
                          <div className="mb-6 space-y-3">
                            <div className="relative group overflow-hidden rounded-sm border border-noir-gold/20 aspect-video bg-noir-black flex items-center justify-center">
                              <img 
                                src={caso.imagemUrl}
                                alt="Cena do Crime"
                                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-noir-black/80 to-transparent pointer-events-none" />
                              <div className="absolute bottom-2 left-3 flex items-center gap-2">
                                 <div className="w-1.5 h-1.5 rounded-full bg-accent-red animate-pulse" />
                                 <span className="text-[8px] font-black text-white/40 uppercase tracking-[0.4em]">REGISTRO FOTOGRÁFICO R2-ID {caso.id.split('-')[1]}</span>
                              </div>
                            </div>
                            
                            <div className="w-full">
                              <Button 
                                variant="ghost" 
                                className="w-full !py-2 !border-noir-gold/20 text-[10px] flex items-center justify-center gap-2"
                                onClick={async () => {
                                  try {
                                    const response = await fetch(caso.imagemUrl)
                                    const blob = await response.blob()
                                    const url = window.URL.createObjectURL(blob)
                                    const a = document.createElement('a')
                                    a.href = url
                                    a.download = `cena-crime-${caso.id}.jpg`
                                    document.body.appendChild(a)
                                    a.click()
                                    window.URL.revokeObjectURL(url)
                                  } catch (err) {
                                    console.error('Erro ao baixar:', err)
                                    window.open(caso.imagemUrl, '_blank')
                                  }
                                }}
                              >
                                <span>📥</span> BAIXAR CENA
                              </Button>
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
                <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-white/60">Suspeitos no Radar</h3>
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

          {/* Segredo do Caso (The Archive) */}
          <section>
            <div className="relative group">
              <Card variant="glass" className={`border-l-4 transition-all duration-500 ${mostrarSegredo ? 'border-l-accent-red bg-accent-red/5' : 'border-l-white/10'}`}>
                <button
                  onClick={() => setMostrarSegredo(!mostrarSegredo)}
                  className="w-full p-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${mostrarSegredo ? 'bg-accent-red animate-pulse' : 'bg-white/20'}`} />
                    <span className="text-xs font-bold uppercase tracking-[0.3em] text-accent-red">ARQUIVO CONFIDENCIAL</span>
                  </div>
                  <span className={`text-xs text-accent-red transition-transform ${mostrarSegredo ? 'rotate-180' : ''}`}>▼</span>
                </button>
                
                <AnimatePresence>
                  {mostrarSegredo && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-4 pb-6 overflow-hidden"
                    >
                      <div className="space-y-1 mt-2">
                        {[
                          { label: 'Crime', value: caso.crime, color: 'text-white/60' },
                          { label: 'Culpado', value: caso.culpado, color: 'text-accent-red font-black underline decoration-accent-red/30 underline-offset-4' },
                          { label: 'Local', value: caso.local, color: 'text-white/60' },
                          { label: 'Objeto', value: caso.objeto, color: 'text-white/60' }
                        ].map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center py-3 border-b border-white/5 last:border-0">
                            <span className="text-[10px] uppercase tracking-[0.2em] text-white/20 font-bold">{item.label}</span>
                            <span className={`text-sm tracking-wide ${item.color}`}>{item.value}</span>
                          </div>
                        ))}
                        <div className="pt-4 mt-2">
                          <span className="text-[10px] uppercase tracking-[0.2em] text-white/20 font-bold block mb-2">Motivação Real</span>
                          <p className="text-xs leading-relaxed text-white/60 italic bg-noir-black/40 p-4 rounded border border-white/5">
                            "{caso.motivo}"
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
              {/* Top "Top Secret" stamp decoration */}
              {!mostrarSegredo && (
                <div className="absolute top-2 right-12 px-2 py-1 border-2 border-accent-red/20 text-accent-red/20 text-[8px] font-black uppercase tracking-widest rotate-12 pointer-events-none">
                  CLASSIFIED
                </div>
              )}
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
                        sfx.flip()
                        sfx.reveal()
                        revelarPista()
                        setTimeout(() => {
                          if (rodada < caso.rodadasMax) {
                            proximaRodada()
                          }
                        }, 500)
                      } else {
                        sfx.flip()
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
                      <div className="mt-6 pt-2 border-t border-white/5 flex justify-between items-center opacity-40">
                        <span className="text-[8px] uppercase tracking-[0.5em]">Evidência Criminal</span>
                        <span className="text-[8px] uppercase tracking-[0.2em] font-mono">ID-{pista.id.slice(0,6)}</span>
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
              IDENTIFICAR CULPADO
            </Button>
          </div>
        </div>

        {/* Global Modals/Overlays */}
        <AnimatePresence>
          {gameOver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-noir-black/95 backdrop-blur-md"
            >
              <Card variant="glass" className="w-full max-w-sm p-8 text-center border-t-4 border-t-accent-red">
                <h3 className="text-2xl font-bold text-accent-red mb-2 uppercase tracking-[0.3em]">Caso Encerrado</h3>
                <p className="text-white/40 text-xs mb-8 uppercase tracking-widest">O tempo ou as chances se esgotaram.</p>
                <Button
                  variant="noir"
                  onClick={() => {
                    useGameStore.getState().resetGame()
                    setScreen('home')
                  }}
                  className="w-full"
                >
                  Novo Relatório
                </Button>
              </Card>
            </motion.div>
          )}

          {/* Suspeitos Interrogatório Modal */}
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
                          {silenciado ? (
                            <span className="text-[8px] font-black text-accent-red uppercase border border-accent-red/20 px-2 py-1">SILENCIADO</span>
                          ) : (
                            <span className="text-lg opacity-20">💬</span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                  <footer className="p-4 bg-noir-black/40 text-center">
                    <p className="text-[9px] text-white/20 uppercase tracking-[0.2em]">Selecione um suspeito para confrontar as evidências</p>
                  </footer>
                </Card>
              </motion.div>
            </motion.div>
          )}

          {/* Resultado Interrogatório Modal */}
          {resultadoInterrogatorio && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-noir-black/95 backdrop-blur-md flex items-center justify-center p-6 z-[70]"
              onClick={closeResultado}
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
                  <h3 className="text-xl font-bold text-noir-gold mb-2" style={{ fontFamily: 'var(--font-serif)' }}>{resultadoInterrogatorio.suspeito}</h3>
                  <div className="w-8 h-px bg-noir-gold/30 mx-auto" />
                </div>
                
                <div className="space-y-4 mb-8">
                  {resultadoInterrogatorio.pergunta && (
                    <div className="text-left">
                      <span className="text-[10px] text-noir-gold/50 uppercase tracking-widest font-bold block mb-1">Interrogatório:</span>
                      <div className="p-3 bg-white/5 border border-white/10 rounded-lg">
                        <p className="text-xs text-white/80 font-medium">
                          — {resultadoInterrogatorio.pergunta}
                        </p>
                      </div>
                    </div>
                  )}
                  
                  <div className="text-left">
                    {resultadoInterrogatorio.pergunta && <span className="text-[10px] text-noir-gold/50 uppercase tracking-widest font-bold block mb-1">Resposta:</span>}
                    <Card variant="glass" className="p-5 relative overflow-hidden border-noir-gold/20">
                      <p className="text-sm leading-relaxed text-white/90 italic relative z-10">
                        "{resultadoInterrogatorio.mensagem}"
                      </p>
                      <div className="absolute -top-4 -right-4 text-7xl text-noir-gold/5 font-serif select-none">"</div>
                    </Card>
                  </div>
                </div>
                
                <Button
                  variant="noir"
                  onClick={closeResultado}
                  className="w-full"
                >
                  OK
                </Button>
              </motion.div>
            </motion.div>
          )}
          
          {/* Acusar Modal */}
          {mostrarAcusar && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-noir-black/95 backdrop-blur-md flex items-center justify-center p-6 z-[80]"
              onClick={() => setMostrarAcusar(false)}
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
              >
                <Card variant="glass" className="border-t-4 border-t-accent-red p-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-accent-red/10 border border-accent-red/20 flex items-center justify-center mx-auto mb-6">
                    <span className="text-3xl text-accent-red">⚖️</span>
                  </div>
                  <h3 className="text-xl font-bold text-white uppercase tracking-[0.2em] mb-4">O Veredito</h3>
                  <p className="text-xs text-white/40 mb-8 uppercase tracking-widest">Aponte o culpado com base nas evidências. <br/>Um erro encerrará a investigação.</p>
                  
                  <div className="space-y-2 mb-8 max-h-48 overflow-y-auto pr-2 scrollbar-hide">
                    {caso.suspeitos.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          const resultado = useGameStore.getState().indicarCulpado(s.id)
                          setMostrarAcusar(false)
                          if (resultado.correto) sfx.victory()
                          else sfx.defeat()
                          setTimeout(() => {
                            setResultadoAcusacao({
                              correto: resultado.correto,
                              suspeito: s.nome,
                              culpado: caso.culpado
                            })
                          }, 300)
                        }}
                        className="w-full text-left p-4 rounded bg-white/5 border border-white/5 hover:border-accent-red/50 transition-all font-bold text-sm tracking-wide"
                      >
                        {s.nome}
                      </button>
                    ))}
                  </div>
                  
                  <Button
                    variant="ghost"
                    onClick={() => setMostrarAcusar(false)}
                    className="w-full !border-white/5 !text-white/30"
                  >
                    Recuar
                  </Button>
                </Card>
              </motion.div>
            </motion.div>
          )}
          
          {/* Resultado Acusação Modal */}
          {resultadoAcusacao && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-noir-black/98 backdrop-blur-xl flex items-center justify-center p-6 z-[200]"
            >
              <motion.div
                initial={{ scale: 0.8, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                className="w-full max-w-sm text-center"
              >
                <div className={`w-32 h-32 rounded-full mx-auto mb-8 flex items-center justify-center border-4 ${
                  resultadoAcusacao.correto ? 'border-success/50 bg-success/10' : 'border-accent-red/50 bg-accent-red/10'
                }`}>
                  <span className="text-6xl">
                    {resultadoAcusacao.correto ? '⚖️' : '💀'}
                  </span>
                </div>
                
                <h3 className={`text-3xl font-black mb-4 uppercase tracking-[0.2em] ${
                  resultadoAcusacao.correto ? 'text-success' : 'text-accent-red'
                }`}>
                  {resultadoAcusacao.correto ? 'JUSTIÇA FEITA' : 'CULPADO ESCAPOU'}
                </h3>
                
                <Card variant="glass" className="mb-12 p-8">
                  <p className="text-white/60 text-sm leading-relaxed mb-4">
                    {resultadoAcusacao.correto 
                      ? `Você capturou ${resultadoAcusacao.suspeito}. O caso foi encerrado com sucesso.`
                      : `A acusação contra ${resultadoAcusacao.suspeito} falhou. O verdadeiro culpado era ${resultadoAcusacao.culpado}.`
                    }
                  </p>
                  <div className="w-12 h-px bg-white/10 mx-auto" />
                </Card>
                
                <Button
                  variant="noir"
                  onClick={() => {
                    setResultadoAcusacao(null)
                    useGameStore.getState().resetGame()
                    setScreen('home')
                  }}
                  className="w-full"
                >
                  {resultadoAcusacao.correto ? 'ARQUIVAR CASO' : 'TENTAR NOVAMENTE'}
                </Button>
              </motion.div>
            </motion.div>
          )}
          
          {/* Evento Atual Modal */}
          {eventoAtual && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-noir-black/95 backdrop-blur-md flex items-center justify-center p-6 z-[300]"
            >
              <motion.div
                initial={{ scale: 0.8, rotate: -2 }}
                animate={{ scale: 1, rotate: 0 }}
                className="w-full max-w-sm"
              >
                <Card variant="glass" className="p-8 text-center border-t-4 border-t-noir-gold">
                  <span className="text-5xl block mb-6">
                    {eventoAtual.tipo === 'testemunha_mentiu' ? '🤐' : 
                     eventoAtual.tipo === 'documento_apareceu' ? '📜' : '🎞️'}
                  </span>
                  
                  <h3 className="font-bold text-lg mb-4 text-noir-gold uppercase tracking-[0.3em]">
                    {eventoAtual.tipo === 'testemunha_mentiu' ? 'TESTEMUNHA SILENCIADA' : 
                     eventoAtual.tipo === 'documento_apareceu' ? 'NOVA EVIDÊNCIA' : 'REVELAÇÃO'}
                  </h3>
                  
                  <p className="text-sm leading-relaxed text-white/70 italic mb-8">
                    "{eventoAtual.texto}"
                  </p>
                  
                  <Button
                    variant="noir"
                    onClick={clearEventoAtual}
                    className="w-full"
                  >
                    PROSSEGUIR
                  </Button>
                </Card>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}