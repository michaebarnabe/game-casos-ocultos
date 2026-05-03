import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button, Card, Badge } from '../components/UI'

export default function SelectionScreen() {
  const { setRoleToMestre, setRoleToInvestigador } = useGameStore()
  
  return (
    <div className="min-h-screen p-6 pb-24">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <div className="mb-8">
          <Badge variant="gold">CASO PRONTO</Badge>
        </div>
        
        <h2 className="text-2xl font-bold mb-4 text-gold-gradient" style={{ fontFamily: 'Oswald, sans-serif' }}>
          ESCOLHA SUA FUNÇÃO
        </h2>
        
        <p className="text-text-secondary mb-8">
          Decida quem será o Mestre ou o Investigador
        </p>
        
        <div className="space-y-4">
          <Card variant="gold" className="text-left">
            <div className="text-center mb-4">
              <span className="text-4xl">🎭</span>
              <h3 className="text-xl font-bold mt-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
                MESTRE
              </h3>
              <p className="text-text-secondary text-sm mt-2">
                Conhece todos os segredos do caso.<br/>
                Guia os investigadores com pistas.
              </p>
            </div>
            <Button
              onClick={setRoleToMestre}
              className="w-full"
            >
              Sou o Mestre
            </Button>
          </Card>
          
          <Card className="text-left">
            <div className="text-center mb-4">
              <span className="text-4xl">🔍</span>
              <h3 className="text-xl font-bold mt-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
                INVESTIGADOR
              </h3>
              <p className="text-text-secondary text-sm mt-2">
                Recebe pistas do Mestre.<br/>
                Tenta resolver o mistério.
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={setRoleToInvestigador}
              className="w-full"
            >
              Sou Investigador
            </Button>
          </Card>
        </div>
      </motion.div>
    </div>
  )
}