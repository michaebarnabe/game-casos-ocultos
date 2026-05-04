import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '../components/UI'
import { useGameStore } from '../store/gameStore'

export default function LoginScreen() {
  const [chave, setChave] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  const setAutenticado = useGameStore((state) => state.setAutenticado)
  const setAccessKey = useGameStore((state) => state.setAccessKey)
  const ACCESS_SECRET = import.meta.env.VITE_ACCESS_SECRET

  const handleLogin = async (e) => {
    e.preventDefault()
    setErro('')
    setLoading(true)

    try {
      const response = await fetch('/api/validar-chave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chave })
      })

      const data = await response.json()

      if (data.valida) {
        localStorage.setItem('jogo_autenticado', 'true')
        localStorage.setItem('jogo_key', chave)
        setAccessKey(chave)
        setAutenticado(true)
      } else {
        setErro(data.mensagem || 'Chave inválida')
      }
    } catch (err) {
      if (ACCESS_SECRET && chave === ACCESS_SECRET) {
        localStorage.setItem('jogo_autenticado', 'true')
        localStorage.setItem('jogo_key', chave)
        setAccessKey(chave)
        setAutenticado(true)
      } else {
        setErro('Erro ao validar. Tente novamente.')
      }
    } finally {

      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-text-primary mb-2">Caso Oculto</h1>
          <p className="text-text-secondary">Digite a chave de acesso para jogar</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <input
              type="password"
              value={chave}
              onChange={(e) => setChave(e.target.value)}
              placeholder="Chave de acesso"
              className="w-full px-4 py-3 bg-bg-secondary border border-border rounded-lg text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
              required
            />
          </div>

          {erro && (
            <p className="text-red-500 text-sm text-center">{erro}</p>
          )}

          <Button
            type="submit"
            disabled={loading || !chave}
            className="w-full"
          >
            {loading ? 'Validando...' : 'Entrar'}
          </Button>
        </form>

        <p className="text-center text-text-muted text-sm mt-6">
          Juego de investigação interativo
        </p>
      </motion.div>
    </div>
  )
}