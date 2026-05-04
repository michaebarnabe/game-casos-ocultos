import { useGameStore } from './store/gameStore'
import { useEffect } from 'react'
import HomeScreen from './pages/HomeScreen'
import NewGameScreen from './pages/NewGameScreen'
import MestreScreen from './pages/MestreScreen'
import AcusacaoScreen from './pages/AcusacaoScreen'
import SettingsScreen from './pages/SettingsScreen'
import SolucaoScreen from './pages/SolucaoScreen'
import LoginScreen from './pages/LoginScreen'
import TutorialScreen from './pages/TutorialScreen'
import DetectiveScreen from './pages/DetectiveScreen'

function App() {
  const screen = useGameStore((state) => state.screen)
  const caso = useGameStore((state) => state.caso)
  const theme = useGameStore((state) => state.config.theme)
  const autenticado = useGameStore((state) => state.autenticado)
  const setAutenticado = useGameStore((state) => state.setAutenticado)
  
  useEffect(() => {
    const isAuth = localStorage.getItem('jogo_autenticado') === 'true'
    const savedKey = localStorage.getItem('jogo_key')
    
    if (isAuth) {
      if (!autenticado) setAutenticado(true)
      if (savedKey) useGameStore.getState().setAccessKey(savedKey)
    }
  }, [])

  
  if (!autenticado) {
    return <LoginScreen />
  }
  
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme || 'dark')
  }, [theme])
  
  useEffect(() => {
    const isTelaInvalida = (screen === 'mestre' || screen === 'detetive' || screen === 'solucao' || screen === 'acusacao') && !caso
    if (isTelaInvalida) {
      console.log('Resetando jogo - tela inválida')
      useGameStore.getState().resetGame()
    }
  }, [screen, caso])
  
  const screens = {
    home: <HomeScreen />,
    newgame: <NewGameScreen />,
    mestre: <MestreScreen />,
    acusacao: <AcusacaoScreen />,
    settings: <SettingsScreen />,
    solucao: <SolucaoScreen />,
    tutorial: <TutorialScreen />,
    detetive: <DetectiveScreen />,
  }
  
  const telaAtual = screens[screen] || screens.home
  
  return (
    <div className="min-h-screen bg-bg-primary">
      {telaAtual}
    </div>
  )
}

export default App