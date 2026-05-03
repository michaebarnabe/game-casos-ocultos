import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button } from '../components/UI'

export default function HomeScreen() {
  const { setScreen, setRole, config } = useGameStore()
  
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-5xl font-bold tracked-widest text-gold-gradient mb-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
          CASO
        </h1>
        <h1 className="text-5xl font-bold tracked-widest text-gold-gradient" style={{ fontFamily: 'Oswald, sans-serif' }}>
          OCULTO
        </h1>
        <p className="text-text-secondary mt-4 text-sm uppercase tracking-widest">
          Jogo de investigator Social
        </p>
      </motion.div>
      
      <div className="w-full max-w-sm space-y-4">
        <Button
          onClick={() => setScreen('newgame')}
          className="w-full"
        >
          Novo Jogo
        </Button>
        
        <Button
          variant="secondary"
          onClick={() => setScreen('tutorial')}
          className="w-full"
        >
          Como Jogar
        </Button>
        
        <Button
          variant="secondary"
          onClick={() => setScreen('settings')}
          className="w-full"
        >
          Configurações
        </Button>
      </div>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="absolute bottom-8 text-text-secondary text-xs"
      >
        Criado por Michael Barnabe • v0.1
      </motion.div>
    </div>
  )
}