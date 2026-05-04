import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button, Card, Badge } from '../components/UI'
import { useEffect } from 'react'

export default function SolucaoScreen() {
  const { caso, setScreen } = useGameStore()
  
  useEffect(() => {
    if (!caso) {
      useGameStore.getState().resetGame()
    }
  }, [caso])
  
  if (!caso) return null
  
  return (
    <div className="min-h-screen bg-bg-primary p-4 pb-28">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <Badge variant="gold" className="mb-4">REVELAÇÃO FINAL</Badge>
        
        <h2 className="text-2xl font-bold mb-6 text-accent-gold" style={{ fontFamily: 'Oswald, sans-serif' }}>
          {caso.titulo}
        </h2>
        
        <Card className="text-left mb-6">
          <div className="space-y-4">
            <div>
              <span className="text-text-secondary text-sm uppercase">Crime</span>
              <p className="text-lg font-bold capitalize">{caso.crime}</p>
            </div>
            
            <div>
              <span className="text-text-secondary text-sm uppercase">Culpado</span>
              <p className="text-xl font-bold text-accent-red">{caso.culpado}</p>
              <p className="text-text-secondary text-sm">{caso.profissaoCulpado}</p>
            </div>
            
            <div>
              <span className="text-text-secondary text-sm uppercase">Local</span>
              <p className="text-lg font-bold">{caso.local}</p>
            </div>
            
            <div>
              <span className="text-text-secondary text-sm uppercase">Objeto</span>
              <p className="text-lg font-bold">{caso.objeto}</p>
            </div>
            
            <div>
              <span className="text-text-secondary text-sm uppercase">Motivo</span>
              <p className="text-lg font-bold">{caso.motivo}</p>
            </div>
          </div>
        </Card>
        
        <Card className="text-left mb-6">
          <h3 className="font-bold text-accent-gold mb-2">Suspeitos</h3>
          <div className="flex flex-wrap gap-2">
            {caso.suspeitos.map((s) => (
              <span 
                key={s} 
                className={`text-xs px-2 py-1 rounded ${
                  s === caso.culpado 
                    ? 'bg-accent-red text-white' 
                    : 'bg-bg-tertiary text-text-secondary'
                }`}
              >
                {s}
              </span>
            ))}
          </div>
        </Card>
        
        <Card className="text-left mb-6">
          <h3 className="font-bold text-accent-gold mb-2">Locais</h3>
          <div className="flex flex-wrap gap-2">
            {caso.locais.map((l) => (
              <span 
                key={l} 
                className={`text-xs px-2 py-1 rounded ${
                  l === caso.local 
                    ? 'bg-accent-red text-white' 
                    : 'bg-bg-tertiary text-text-secondary'
                }`}
              >
                {l}
              </span>
            ))}
          </div>
        </Card>
        
        <div className="space-y-2">
          <Button onClick={() => {
            useGameStore.getState().resetGame()
            setScreen('home')
          }} className="w-full">
            Novo Jogo
          </Button>
          <Button variant="secondary" onClick={() => setScreen('mestre')} className="w-full">
            Voltar ao Jogo
          </Button>
        </div>
      </motion.div>
    </div>
  )
}