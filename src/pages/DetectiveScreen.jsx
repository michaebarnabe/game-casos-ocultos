import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button, Card, Badge } from '../components/UI'
import noirBg from '../assets/noir-bg.png'

export default function DetectiveScreen() {
  const { 
    caso, 
    rodada, 
    pistasReveladas, 
    interrogarSuspeito,
    proximaRodada,
    setScreen,
    gameOver,
    vitoria,
    fazerAcusacao,
    tempoRestante,
    tick
  } = useGameStore()

  const [abaAtiva, setAbaAtiva] = useState('dossie')
  const [mostrarSuspeitos, setMostrarSuspeitos] = useState(false)
  const [resultadoInterrogatorio, setResultadoInterrogatorio] = useState(null)
  const [detalhesRevelados, setDetalhesRevelados] = useState([])
  const [mostrarAcusar, setMostrarAcusar] = useState(false)
  const [acusacao, setAcusacao] = useState({ culpado: '', local: '', objeto: '' })

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => tick(), 1000)
    return () => clearInterval(timer)
  }, [tick])

  if (!caso) return null

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleInterrogar = (suspeitoId) => {
    const suspeitoInfo = caso.suspeitos.find(s => s.id === suspeitoId)
    const interrogatorio = caso.interrogatorios.find(i => i.suspeitoId === suspeitoId)
    const nomeSuspeito = suspeitoInfo ? suspeitoInfo.nome : suspeitoId
    
    if (interrogatorio && interrogatorio.atitude === 'se_nega') {
      setResultadoInterrogatorio({ 
        suspeito: nomeSuspeito, 
        mensagem: interrogatorio.mensagemNegativa || 'Não tenho nada a declarar.',
        icon: '🤐'
      })
      return
    }

    const res = interrogarSuspeito(suspeitoId)
    // No modo detetive, não mostramos se é mentira ou se é o culpado
    setResultadoInterrogatorio({ 
      suspeito: nomeSuspeito, 
      pergunta: res.pergunta,
      mensagem: res.mensagem,
      icon: '💬'
    })
  }

  const handleRevelarDetalhe = (index) => {
    if (detalhesRevelados.includes(index)) return
    setDetalhesRevelados([...detalhesRevelados, index])
  }

  const handleConfirmarAcusacao = () => {
    fazerAcusacao(acusacao)
    setMostrarAcusar(false)
  }

  return (
    <div className="relative min-h-screen bg-noir-black text-white font-sans overflow-x-hidden">
      {/* Background */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center opacity-40"
        style={{ backgroundImage: `url(${noirBg})` }}
      />
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-noir-black/90 via-noir-black/40 to-noir-black/90" />

      {/* Header Estilizado */}
      <header className="relative z-10 p-6 border-b border-white/5 backdrop-blur-md bg-noir-black/40 sticky top-0">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-[0.4em] text-noir-gold font-bold mb-1">Status da Investigação</span>
            <h1 className="text-xl font-bold tracking-tight text-white/90" style={{ fontFamily: 'var(--font-serif)' }}>
              {caso.titulo}
            </h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-widest text-white/30 block mb-0.5">Tempo</span>
              <span className={`font-mono text-lg font-bold ${tempoRestante < 60 ? 'text-red-500 animate-pulse' : 'text-noir-gold'}`}>
                {formatTime(tempoRestante)}
              </span>
            </div>
            <div className="h-10 w-px bg-white/10" />
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-widest text-white/30 block mb-0.5">Rodada</span>
              <span className="text-xl font-bold text-white">{rodada}/{caso.rodadasMax}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto p-6 pb-32">
        {/* Abas de Navegação */}
        <div className="flex gap-1 mb-8 bg-white/5 p-1 rounded-xl border border-white/5">
          {[
            { id: 'dossie', label: 'Dossiê', icon: '📁' },
            { id: 'evidencias', label: 'Evidências', icon: '📸' },
            { id: 'suspeitos', label: 'Suspeitos', icon: '👥' },
            { id: 'pistas', label: 'Pistas', icon: '🔍' }
          ].map(aba => (
            <button
              key={aba.id}
              onClick={() => setAbaAtiva(aba.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-[10px] uppercase tracking-widest font-bold transition-all ${
                abaAtiva === aba.id 
                  ? 'bg-noir-gold text-noir-black shadow-lg shadow-noir-gold/20' 
                  : 'text-white/40 hover:text-white/60 hover:bg-white/5'
              }`}
            >
              <span>{aba.icon}</span>
              <span className="hidden sm:inline">{aba.label}</span>
            </button>
          ))}
        </div>

        {/* Conteúdo Dinâmico das Abas */}
        <AnimatePresence mode="wait">
          {abaAtiva === 'dossie' && (
            <motion.div
              key="dossie"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <Card variant="glass" className="p-8 border-l-4 border-l-noir-gold/50">
                <Badge variant="outline" className="mb-4 border-noir-gold/30 text-noir-gold">Resumo do Caso</Badge>
                <p className="text-lg leading-relaxed text-white/80 italic font-serif">
                  "{caso.resumo}"
                </p>
              </Card>

              <div className="grid md:grid-cols-2 gap-6">
                <Card variant="glass" className="p-6">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-noir-gold" />
                    Descrição da Cena
                  </h3>
                  <div className="space-y-4 text-sm text-white/70 leading-relaxed">
                    {caso.cenaCrime.descricaoGeral.split('\n\n').map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </Card>

                <Card variant="glass" className="p-6">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                    Detalhes Ocultos
                  </h3>
                  <div className="space-y-3">
                    {caso.cenaCrime.detalhesOcultos.map((detalhe, i) => (
                      <div 
                        key={i}
                        className={`p-3 rounded-lg border transition-all ${
                          detalhesRevelados.includes(i)
                            ? 'bg-white/5 border-white/10'
                            : 'bg-noir-black/40 border-dashed border-white/10'
                        }`}
                      >
                        {detalhesRevelados.includes(i) ? (
                          <p className="text-xs text-white/80">{detalhe}</p>
                        ) : (
                          <button 
                            onClick={() => handleRevelarDetalhe(i)}
                            className="w-full text-center py-1 text-[10px] text-white/30 hover:text-white/50 uppercase tracking-widest flex items-center justify-center gap-2"
                          >
                            <span>🔒</span> Investigar Detalhe
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </motion.div>
          )}

          {abaAtiva === 'evidencias' && (
            <motion.div
              key="evidencias"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6"
            >
              <Card variant="glass" className="p-4 overflow-hidden border-noir-gold/20">
                <div className="relative aspect-square md:aspect-video rounded-lg overflow-hidden bg-black flex items-center justify-center border border-white/5">
                  {caso.imagemUrl ? (
                    <img 
                      src={caso.imagemUrl} 
                      alt="Cena do Crime" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-12">
                      <span className="text-4xl block mb-4">🕵️‍♂️</span>
                      <p className="text-white/40 text-sm italic">Buscando evidências fotográficas...</p>
                    </div>
                  )}
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-noir-black/80 backdrop-blur-md border-white/10 text-white/60">EVIDÊNCIA #001</Badge>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {abaAtiva === 'suspeitos' && (
            <motion.div
              key="suspeitos"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {caso.suspeitos.map((sus) => (
                <Card 
                  key={sus.id} 
                  variant="glass" 
                  className="p-4 flex items-center justify-between group hover:border-noir-gold/30 transition-all"
                >
                  <div>
                    <h4 className="font-bold text-white/90">{sus.nome}</h4>
                    <p className="text-[10px] uppercase tracking-widest text-white/40">{sus.profissao}</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="!py-1 !px-3 text-[10px]"
                    onClick={() => handleInterrogar(sus.id)}
                  >
                    INTERROGAR
                  </Button>
                </Card>
              ))}
            </motion.div>
          )}

          {abaAtiva === 'pistas' && (
            <motion.div
              key="pistas"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              {pistasReveladas.length === 0 ? (
                <Card variant="glass" className="p-12 text-center">
                  <p className="text-white/30 italic text-sm">Nenhuma pista concreta foi encontrada até agora...</p>
                </Card>
              ) : (
                pistasReveladas.map((pista, i) => (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={i}
                  >
                    <Card variant="glass" className="p-4 border-l-2 border-l-noir-gold/30 flex gap-4 items-start">
                      <span className="text-noir-gold font-mono text-xs pt-1">{String(i + 1).padStart(2, '0')}</span>
                      <p className="text-sm text-white/80 leading-relaxed">{pista}</p>
                    </Card>
                  </motion.div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Fixo */}
      <footer className="fixed bottom-0 left-0 right-0 p-6 z-30 pointer-events-none">
        <div className="max-w-4xl mx-auto flex gap-4 pointer-events-auto">
          <Button
            variant="ghost"
            className="flex-1 bg-noir-black/80 backdrop-blur-md"
            onClick={() => setScreen('home')}
          >
            Sair
          </Button>
          
          <Button
            variant="noir"
            className="flex-1 shadow-2xl"
            onClick={() => setMostrarAcusar(true)}
          >
            RESOLVER CASO
          </Button>

          <Button
            variant="ghost"
            className="flex-1 bg-white/5 backdrop-blur-md"
            onClick={proximaRodada}
          >
            PRÓX. RODADA
          </Button>
        </div>
      </footer>

      {/* Modal de Interrogatório */}
      <AnimatePresence>
        {resultadoInterrogatorio && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-noir-black/95 backdrop-blur-md flex items-center justify-center p-6 z-[100]"
            onClick={() => setResultadoInterrogatorio(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-sm"
              onClick={e => e.stopPropagation()}
            >
              <div className="text-center mb-6">
                <div className="w-16 h-16 rounded-full bg-noir-gold/10 border border-noir-gold/20 flex items-center justify-center mx-auto mb-3">
                  <span className="text-3xl">{resultadoInterrogatorio.icon}</span>
                </div>
                <h3 className="text-lg font-bold text-noir-gold uppercase tracking-widest">{resultadoInterrogatorio.suspeito}</h3>
              </div>

              <div className="space-y-4 mb-6">
                {resultadoInterrogatorio.pergunta && (
                  <div className="p-3 bg-white/5 border border-white/10 rounded-lg">
                    <p className="text-xs text-white/60 italic">— {resultadoInterrogatorio.pergunta}</p>
                  </div>
                )}
                <Card variant="glass" className="p-5 border-noir-gold/20">
                  <p className="text-sm leading-relaxed text-white/90">
                    "{resultadoInterrogatorio.mensagem}"
                  </p>
                </Card>
              </div>

              <Button variant="noir" className="w-full" onClick={() => setResultadoInterrogatorio(null)}>OK</Button>
            </motion.div>
          </motion.div>
        )}

        {/* Modal de Acusação */}
        {mostrarAcusar && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-noir-black/98 backdrop-blur-xl flex items-center justify-center p-6 z-[100]"
          >
            <div className="w-full max-w-md space-y-8">
              <header className="text-center">
                <h2 className="text-2xl font-bold text-noir-gold mb-2" style={{ fontFamily: 'var(--font-serif)' }}>Relatório Final</h2>
                <p className="text-white/40 text-[10px] uppercase tracking-widest">Identifique os responsáveis para fechar o caso</p>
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
            </div>
          </motion.div>
        )}

        {/* Tela de Fim de Jogo */}
        {gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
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
                  {vitoria ? 'O culpado está atrás das grades' : 'O assassino escapou pela noite'}
                </p>
              </div>

              <Card variant="glass" className="p-6 text-left border-noir-gold/20">
                <h4 className="text-noir-gold text-xs font-bold uppercase mb-4">A Verdade Revelada:</h4>
                <div className="space-y-3 text-sm">
                  <p><span className="text-white/40">Culpado:</span> {caso.culpado}</p>
                  <p><span className="text-white/40">Motivo:</span> {caso.motivo}</p>
                  <p><span className="text-white/40">O que aconteceu:</span> {caso.resumo}</p>
                </div>
              </Card>

              <Button variant="noir" className="w-full py-4" onClick={() => window.location.reload()}>
                VOLTAR AO MENU
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
