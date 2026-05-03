import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import { Button, Card, Badge, ProgressBar } from '../components/UI'

export default function InvestigadorScreen() {
  const { 
    caso, 
    rodada, 
    pistasReveladas, 
    setScreen 
  } = useGameStore()
  
  const [expandedPistas, setExpandedPistas] = useState(true)
  
  if (!caso) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-text-secondary">Aguardando caso...</p>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen p-4 pb-28">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="flex items-center justify-between mb-4">
          <Badge variant="gold">INVESTIGADOR</Badge>
          <Badge variant="red">RODADA {rodada}/{caso.rodadasMax}</Badge>
        </div>
        
        <ProgressBar 
          current={rodada} 
          max={caso.rodadasMax} 
        />
        
        <Card className="mt-4">
          <h3 className="font-bold text-accent-gold uppercase text-sm mb-2">
            {caso.titulo}
          </h3>
          <p className="text-text-secondary text-sm">
            Um {caso.crime} foi cometido.<br/>
            Investiguem os fatos e encontrem o culpado!
          </p>
          
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="text-xs bg-bg-tertiary px-2 py-1 rounded">
              {caso.suspeitos.length} suspeitos
            </span>
            <span className="text-xs bg-bg-tertiary px-2 py-1 rounded">
              {caso.locais.length} locais
            </span>
            <span className="text-xs bg-bg-tertiary px-2 py-1 rounded">
              {caso.objetos.length} objetos
            </span>
          </div>
        </Card>
        
        <div className="mt-4">
          <button
            onClick={() => setExpandedPistas(!expandedPistas)}
            className="w-full"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase text-sm">
                {expandedPistas ? '▼' : '▶'} Pistas ({pistasReveladas.length})
              </span>
            </div>
          </button>
          
          <AnimatePresence>
            {expandedPistas && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
              >
                {pistasReveladas.length === 0 ? (
                  <p className="text-text-secondary text-sm mt-2">
                    Aguarde a próxima rodada para receber pistas...
                  </p>
                ) : (
                  <ul className="space-y-2 mt-2">
                    {pistasReveladas.map((p, idx) => (
                      <li key={idx} className="text-sm bg-bg-tertiary p-3 rounded border-l-2 border-accent-gold">
                        {p}
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <div className="mt-6 space-y-3">
          <Button
            onClick={() => setScreen('acusacao')}
            className="w-full"
          >
            Fazer Acusação
          </Button>
          
          <p className="text-text-secondary text-xs text-center">
         Procurem pistas e conversem entre vocês!
          </p>
        </div>
      </motion.div>
    </div>
  )
}