import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button, Card } from '../components/UI'

export default function TutorialScreen() {
  const { setScreen } = useGameStore()
  
  return (
    <div className="min-h-screen p-6 pb-24">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <h2 className="text-2xl font-bold text-center mb-6 text-gold-gradient" style={{ fontFamily: 'Oswald, sans-serif' }}>
          COMO JOGAR
        </h2>
        
        <div className="space-y-4">
          <Card>
            <div className="text-3xl mb-2">🎭</div>
            <h3 className="font-bold text-accent-gold mb-2">O Mestre</h3>
            <p className="text-text-secondary text-sm">
              Um jogador é selecionado para ser o Mestre. Ele conhece todos os segredos do caso 
              e conduz a investigação liberando pistas a cada rodada.
            </p>
          </Card>
          
          <Card>
            <div className="text-3xl mb-2">🔍</div>
            <h3 className="font-bold text-accent-gold mb-2">Investigadores</h3>
            <p className="text-text-secondary text-sm">
              Os demais jogadores recebem pistas do Mestre e devem trabalhar juntos 
              para descobrir: Quem foi o culpado, onde ocorreu, e qual objeto foi usado.
            </p>
          </Card>
          
          <Card>
            <div className="text-3xl mb-2">🎯</div>
            <h3 className="font-bold text-accent-gold mb-2">Rodadas</h3>
            <p className="text-text-secondary text-sm">
              O jogo possui 8 rodadas. A cada rodada, o Maestro libera novas pistas. 
              Os investigadores podem fazer apenas uma acusação, errar custa 2 rodadas!
            </p>
          </Card>
          
          <Card>
            <div className="text-3xl mb-2">⚠️</div>
            <h3 className="font-bold text-accent-gold mb-2">Regras</h3>
            <ul className="text-text-secondary text-sm space-y-1">
              <li>• Acusação errada = -2 rodadas</li>
              <li>• Investigar local inútil = -1 rodada</li>
              <li>• Insistir no mesmo suspeito = ele se cala</li>
            </ul>
          </Card>
          
          <Card>
            <div className="text-3xl mb-2">💡</div>
            <h3 className="font-bold text-accent-gold mb-2">Dicas</h3>
            <p className="text-text-secondary text-sm">
              Prestem atenção às pistas! O culpado pode estar mais próximo do que vocês pensam. 
              Conversem entre vocês e marquem os suspeito!
            </p>
          </Card>
        </div>
        
        <div className="mt-6">
          <Button onClick={() => setScreen('home')} className="w-full">
            Entendi!
          </Button>
        </div>
      </motion.div>
    </div>
  )
}