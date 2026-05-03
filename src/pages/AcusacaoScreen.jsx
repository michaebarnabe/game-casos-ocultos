import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button, Card, Badge } from '../components/UI'

export default function AcusacaoScreen() {
  const { caso,ultimasAcusacoes,tentativas, fazerAcusacao, setScreen } = useGameStore()
  
  const [acusacao, setAcusacao] = useState({
    suspeito: '',
    local: '',
    objeto: ''
  })
  const [resultado, setResultado] = useState(null)
  const [confirmar, setConfirmar] = useState(false)
  
  if (!caso) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-text-secondary">Nenhum caso ativo</p>
      </div>
    )
  }
  
  const handleSubmit = () => {
    if (!acusacao.suspeito || !acusacao.local || !acusacao.objeto) {
      return
    }
    
    const result = fazerAcusacao(acusacao)
    setResultado(result)
    setConfirmar(true)
  }
  
  const handleClose = () => {
    if (resultado?.victory) {
      useGameStore.getState().resetGame()
      setScreen('home')
    } else {
      setConfirmar(false)
      setResultado(null)
    }
  }
  
  return (
    <div className="min-h-screen p-4 pb-28">
      <AnimatePresence>
        {confirmar && resultado && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-bg-primary bg-opacity-95 z-50 flex items-center justify-center p-6"
          >
            <Card className="w-full text-center">
              {resultado.victory ? (
                <>
                  <div className="text-6xl mb-4">🎉</div>
                  <h2 className="text-2xl font-bold text-accent-gold mb-2">
                    VITÓRIA!
                  </h2>
                  <p className="text-text-secondary mb-4">
                    Você descobriu a verdade!
                  </p>
                  <div className="text-left space-y-2 mb-4 bg-bg-tertiary p-3 rounded">
                    <p><span className="text-text-secondary">Culpado:</span> {caso.culpado}</p>
                    <p><span className="text-text-secondary">Local:</span> {caso.local}</p>
                    <p><span className="text-text-secondary">Objeto:</span> {caso.objeto}</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-6xl mb-4">❌</div>
                  <h2 className="text-xl font-bold text-accent-red mb-2">
                    ACUSAÇÃO ERRADA!
                  </h2>
                  <p className="text-text-secondary mb-4">
                    Você acertou {resultado.acertos}/3 elementos.
                  </p>
                </>
              )}
              <Button onClick={handleClose} className="w-full">
                {resultado.victory ? 'Novo Jogo' : 'Continuar'}
              </Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div>
        <div className="flex items-center justify-between mb-4">
          <Badge variant="gold">ACUSAÇÃO</Badge>
          <Badge variant="red">
            Tentativa {tentativas + 1}/{caso.accusationsMax}
          </Badge>
        </div>
        
        <Card className="mb-4">
          <p className="text-text-secondary text-sm mb-4">
            Make sua acusação baseado nas pistas encontradas.
            Você tem apenas {caso.accusationsMax - tentativas} tentativas!
          </p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-text-secondary text-xs uppercase mb-2">
                Suspeito
              </label>
              <select
                className="select-field"
                value={acusacao.suspeito}
                onChange={(e) => setAcusacao({ ...acusacao, suspeito: e.target.value })}
              >
                <option value="">Selecione o suspeito</option>
                {caso.suspeitos.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-text-secondary text-xs uppercase mb-2">
                Local
              </label>
              <select
                className="select-field"
                value={acusacao.local}
                onChange={(e) => setAcusacao({ ...acusacao, local: e.target.value })}
              >
                <option value="">Selecione o local</option>
                {caso.locais.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-text-secondary text-xs uppercase mb-2">
                Objeto
              </label>
              <select
                className="select-field"
                value={acusacao.objeto}
                onChange={(e) => setAcusacao({ ...acusacao, objeto: e.target.value })}
              >
                <option value="">Selecione o objeto</option>
                {caso.objetos.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
          </div>
        </Card>
        
        {ultimasAcusacoes.length > 0 && (
          <Card className="mb-4">
            <h4 className="font-bold text-xs uppercase text-text-secondary mb-2">
              Tentativas Anteriores
            </h4>
            <ul className="space-y-2">
              {ultimasAcusacoes.map((a, idx) => (
                <li key={idx} className="text-sm bg-bg-tertiary p-2 rounded">
                  <span className="text-text-secondary">#{a.tentativa}</span> {a.culpado} | {a.local} | {a.objeto} 
                  <span className="text-accent-gold ml-2">({a.acertos}/3)</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
        
        <div className="space-y-3">
          <Button
            onClick={handleSubmit}
            disabled={!acusacao.suspeito || !acusacao.local || !acusacao.objeto}
            className="w-full"
          >
            Confirmar Acusação
          </Button>
          
          <Button
            variant="secondary"
            onClick={() => setScreen('investigador')}
            className="w-full"
          >
            Voltar
          </Button>
        </div>
      </div>
    </div>
  )
}