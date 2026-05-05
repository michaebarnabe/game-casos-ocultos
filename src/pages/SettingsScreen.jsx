import { useState } from 'react'
import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button, Card } from '../components/UI'
import noirBg from '../assets/noir-bg.png'
import { sfx } from '../utils/soundEngine'

export default function SettingsScreen() {
  const { config, setConfig, setScreen } = useGameStore()

  const [sfxOn, setSfxOn]     = useState(sfx.isSfxEnabled)
  const [musicOn, setMusicOn] = useState(sfx.isMusicEnabled)

  const toggleSom = () => {
    const next = sfx.toggleSfx()
    setSfxOn(next)
    setConfig({ som: next })
  }

  const toggleMusic = () => {
    const next = sfx.toggleMusic()
    setMusicOn(next)
  }

  const toggleVibracao = () => setConfig({ vibracao: !config.vibracao })

  const toggleTheme = () => {
    const newTheme = config.theme === 'dark' ? 'light' : 'dark'
    setConfig({ theme: newTheme })
    document.documentElement.setAttribute('data-theme', newTheme)
  }

  return (
    <div className="relative min-h-screen p-6 pb-24 overflow-x-hidden bg-noir-black text-white">
      {/* Background */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${noirBg})` }}
      >
        <div className="absolute inset-0 bg-noir-black/90 backdrop-blur-md" />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative z-10 max-w-lg mx-auto"
      >
        <header className="text-center mb-12 pt-8">
          <motion.h2
            initial={{ y: -20 }}
            animate={{ y: 0 }}
            className="text-3xl font-bold tracking-[0.2em] text-noir-gold mb-2"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            AJUSTES
          </motion.h2>
          <p className="text-white/40 text-[10px] uppercase tracking-[0.3em]">
            Configurações da Agência
          </p>
        </header>

        <div className="space-y-4">

          {/* SFX Toggle */}
          <Card variant="glass" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-noir-gold uppercase text-xs tracking-widest mb-1">
                  🔊 Efeitos Sonoros
                </h3>
                <p className="text-white/40 text-[10px]">
                  SONS DE AÇÃO — INTERROGATÓRIO, PISTAS E VEREDITO
                </p>
              </div>
              <button
                onClick={toggleSom}
                className={`relative w-12 h-6 rounded-full transition-all duration-300 border ${
                  sfxOn ? 'bg-noir-gold border-noir-gold' : 'bg-noir-black border-white/20'
                }`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full transition-all duration-300 ${
                  sfxOn ? 'left-7 bg-noir-black' : 'left-1 bg-white/20'
                }`} />
              </button>
            </div>
          </Card>

          {/* Music Toggle */}
          <Card variant="glass" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-noir-gold uppercase text-xs tracking-widest mb-1">
                  🎵 Música de Fundo
                </h3>
                <p className="text-white/40 text-[10px]">
                  TRILHA SONORA NOIR DURANTE A INVESTIGAÇÃO
                </p>
              </div>
              <button
                onClick={toggleMusic}
                className={`relative w-12 h-6 rounded-full transition-all duration-300 border ${
                  musicOn ? 'bg-noir-gold border-noir-gold' : 'bg-noir-black border-white/20'
                }`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full transition-all duration-300 ${
                  musicOn ? 'left-7 bg-noir-black' : 'left-1 bg-white/20'
                }`} />
              </button>
            </div>
          </Card>

          {/* Vibração */}
          <Card variant="glass" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-noir-gold uppercase text-xs tracking-widest mb-1">
                  📳 Resposta Tátil
                </h3>
                <p className="text-white/40 text-[10px]">
                  VIBRAÇÃO EM ERROS DE ACUSAÇÃO
                </p>
              </div>
              <button
                onClick={toggleVibracao}
                className={`relative w-12 h-6 rounded-full transition-all duration-300 border ${
                  config.vibracao ? 'bg-noir-gold border-noir-gold' : 'bg-noir-black border-white/20'
                }`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full transition-all duration-300 ${
                  config.vibracao ? 'left-7 bg-noir-black' : 'left-1 bg-white/20'
                }`} />
              </button>
            </div>
          </Card>

          {/* Sistema */}
          <Card variant="glass" className="p-6">
            <h3 className="font-bold text-noir-gold uppercase text-xs tracking-widest mb-3">
              Arquivo do Sistema
            </h3>
            <div className="text-white/40 text-[10px] space-y-2 uppercase tracking-wider">
              <p>VERSÃO DO PROTOCOLO: 2.1.0-NOIR</p>
              <p>LICENÇA: AGENTE AUTORIZADO</p>
              <p className="pt-2 text-noir-gold/40">"A verdade é um quebra-cabeça de mil peças."</p>
            </div>
          </Card>

          {/* Zona de Risco */}
          <Card variant="glass" className="p-6 border-red-900/50">
            <h3 className="font-bold text-red-500 uppercase text-xs tracking-widest mb-3">
              Zona de Risco
            </h3>
            <Button
              variant="secondary"
              onClick={() => {
                if (confirm('Isso apagará todo o progresso. Confirmar?')) {
                  useGameStore.getState().resetGame()
                  setScreen('home')
                }
              }}
              className="w-full text-[10px] !border-red-900/50 !text-red-500 hover:!bg-red-900/10"
            >
              Excluir Registros e Sair
            </Button>
          </Card>
        </div>

        <div className="mt-12 flex flex-col items-center gap-6">
          <Button
            variant="ghost"
            onClick={() => setScreen('home')}
            className="w-full max-w-xs"
          >
            Fechar Arquivo
          </Button>
          <div className="text-white/10 text-[10px] uppercase tracking-[0.5em] font-medium">
            Desenv. MB
          </div>
        </div>
      </motion.div>
    </div>
  )
}