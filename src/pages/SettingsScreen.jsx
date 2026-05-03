import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button, Card } from '../components/UI'

export default function SettingsScreen() {
  const { config, setConfig, setScreen } = useGameStore()
  
  const toggleSom = () => setConfig({ som: !config.som })
  const toggleVibracao = () => setConfig({ vibracao: !config.vibracao })
  const toggleTheme = () => {
    const newTheme = config.theme === 'dark' ? 'light' : 'dark'
    setConfig({ theme: newTheme })
    document.documentElement.setAttribute('data-theme', newTheme)
  }
  
  return (
    <div className="min-h-screen p-6 pb-24">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <h2 className="text-2xl font-bold text-center mb-6 text-gold-gradient" style={{ fontFamily: 'Oswald, sans-serif' }}>
          CONFIGURAÇÕES
        </h2>
        
        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold">Tema</h3>
                <p className="text-text-secondary text-sm">
                  {config.theme === 'dark' ? 'Modo Escuro' : 'Modo Claro'}
                </p>
              </div>
              <button
                onClick={toggleTheme}
                className={`w-14 h-8 rounded-full transition-colors ${
                  config.theme === 'dark' ? 'bg-gray-800' : 'bg-accent-gold'
                }`}
              >
                <div className={`w-6 h-6 rounded-full bg-white transition-transform flex items-center justify-center text-xs ${
                  config.theme === 'dark' ? 'translate-x-1' : 'translate-x-7'
                }`}>
                  {config.theme === 'dark' ? '🌙' : '☀️'}
                </div>
              </button>
            </div>
          </Card>
          
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold">Som</h3>
                <p className="text-text-secondary text-sm">
                  Som ao revelar pistas
                </p>
              </div>
              <button
                onClick={toggleSom}
                className={`w-14 h-8 rounded-full transition-colors ${
                  config.som ? 'bg-accent-gold' : 'bg-bg-tertiary'
                }`}
              >
                <div className={`w-6 h-6 rounded-full bg-white transition-transform ${
                  config.som ? 'translate-x-7' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </Card>
          
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold">Vibração</h3>
                <p className="text-text-secondary text-sm">
                  Vibração ao errar acusação
                </p>
              </div>
              <button
                onClick={toggleVibracao}
                className={`w-14 h-8 rounded-full transition-colors ${
                  config.vibracao ? 'bg-accent-gold' : 'bg-bg-tertiary'
                }`}
              >
                <div className={`w-6 h-6 rounded-full bg-white transition-transform ${
                  config.vibracao ? 'translate-x-7' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </Card>
          
          <Card>
            <h3 className="font-bold mb-2">Sobre</h3>
            <div className="text-text-secondary text-sm space-y-1">
              <p>CASO OCULTO v1.0</p>
              <p>Jogo de investigação social</p>
              <p className="mt-2">Feito para jogar offline com amigos.</p>
            </div>
          </Card>
          
          <Card>
            <h3 className="font-bold mb-2 text-accent-red">Dados</h3>
            <Button
              variant="secondary"
              onClick={() => {
                useGameStore.getState().resetGame()
                setScreen('home')
              }}
              className="w-full"
            >
              Limpar Dados e Sair
            </Button>
          </Card>
        </div>
        
        <div className="mt-6">
          <Button onClick={() => setScreen('home')} className="w-full">
            Voltar
          </Button>
        </div>
      </motion.div>
    </div>
  )
}