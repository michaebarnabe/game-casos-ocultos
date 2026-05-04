import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button } from '../components/UI'
import noirBg from '../assets/noir-bg.png'

export default function HomeScreen() {
  const { setScreen } = useGameStore()
  
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-6 overflow-hidden bg-noir-black">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat scale-105"
        style={{ backgroundImage: `url(${noirBg})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-noir-black/40 via-noir-black/60 to-noir-black/90" />
      </div>

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="relative z-10 text-center mb-16"
      >
        <div className="inline-block mb-4">
          <motion.div 
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="h-px w-full bg-noir-gold/50"
          />
          <h2 className="text-noir-gold text-xs uppercase tracking-[0.4em] py-2 font-medium">
            Agência de Investigação
          </h2>
          <motion.div 
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="h-px w-full bg-noir-gold/50"
          />
        </div>

        <h1 
          className="text-7xl md:text-8xl font-bold text-white tracking-tighter mb-2 drop-shadow-2xl"
          style={{ fontFamily: 'var(--font-serif)', letterSpacing: '-0.02em' }}
        >
          CASO
        </h1>
        <h1 
          className="text-7xl md:text-8xl font-bold text-noir-gold tracking-tighter mb-6 drop-shadow-2xl"
          style={{ fontFamily: 'var(--font-serif)', letterSpacing: '-0.02em' }}
        >
          OCULTO
        </h1>
        
        <p className="text-white/60 text-sm italic tracking-wide max-w-xs mx-auto">
          "A verdade está escondida nas sombras, esperando por quem tem coragem de olhar."
        </p>
      </motion.div>
      
      <div className="relative z-10 w-full max-w-xs space-y-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8 }}
        >
          <button
            onClick={() => setScreen('newgame')}
            className="group relative w-full py-4 bg-noir-gold text-noir-black font-bold uppercase tracking-widest text-sm overflow-hidden transition-all hover:bg-white active:scale-[0.98]"
          >
            <span className="relative z-10">Novo Caso</span>
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </button>
        </motion.div>
        
        <div className="flex gap-4">
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            onClick={() => setScreen('tutorial')}
            className="flex-1 py-3 border border-white/20 text-white/80 text-xs uppercase tracking-widest hover:bg-white/5 transition-colors"
          >
            Como Jogar e Regras
          </motion.button>
          
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            onClick={() => setScreen('settings')}
            className="flex-1 py-3 border border-white/20 text-white/80 text-xs uppercase tracking-widest hover:bg-white/5 transition-colors"
          >
            Configurações
          </motion.button>
        </div>
      </div>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-10 left-10 text-white/20 text-[10px] uppercase tracking-[0.3em] vertical-text hidden md:block"
        style={{ writingMode: 'vertical-rl' }}
      >
        Michael Barnabé Edition • MMXXVI
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 text-white/30 text-[10px] uppercase tracking-[0.2em]"
      >
        Desenv. MB
      </motion.div>
    </div>
  )
}