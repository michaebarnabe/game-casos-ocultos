import { useGameStore } from './store/gameStore'
import { useEffect } from 'react'
import HomeScreen from './pages/HomeScreen'
import NewGameScreen from './pages/NewGameScreen'
import MestreScreen from './pages/MestreScreen'
import AcusacaoScreen from './pages/AcusacaoScreen'
import SettingsScreen from './pages/SettingsScreen'
import SolucaoScreen from './pages/SolucaoScreen'

function App() {
  const screen = useGameStore((state) => state.screen)
  const caso = useGameStore((state) => state.caso)
  const theme = useGameStore((state) => state.config.theme)
  
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme || 'dark')
  }, [theme])
  
  const isTelaInvalida = (screen === 'mestre' || screen === 'solucao' || screen === 'acusacao') && !caso
  
  if (isTelaInvalida) {
    console.log('Resetando jogo - tela inválida')
    useGameStore.getState().resetGame()
  }
  
  const screens = {
    home: <HomeScreen />,
    newgame: <NewGameScreen />,
    mestre: <MestreScreen />,
    acusacao: <AcusacaoScreen />,
    settings: <SettingsScreen />,
    solucao: <SolucaoScreen />,
  }
  
  const telaAtual = screens[screen] || screens.home
  
  return (
    <div className="min-h-screen bg-bg-primary">
      {telaAtual}
    </div>
  )
}

export default App