import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { carregarCaso } from '../cases'

const initialState = {
  screen: 'home',
  caso: null,
  rodada: 1,
  tentativas: 0,
  pistasReveladas: [],
  eventosAtivos: [],
  eventoAtual: null,
  ultimasAcusacoes: [],
  silencias: [],
  interrogatoriosRodada: [],
  role: 'mestre', // 'mestre' ou 'detetive'
  gameOver: false,
  vitoria: null,
  autenticado: false,
  accessKey: null,
  config: {
    som: true,
    vibracao: true,
    jogadores: 4,
    nivel: 'medio',
    tema: 'aleatorio',
    theme: 'dark'
  },
  tempoRestante: 300,
  isPaused: false
}

export const useGameStore = create(
  persist(
    (set, get) => ({
      ...initialState,
      
      resetGame: () => set(initialState),
      
      setScreen: (screen) => set({ screen }),
      
      setEventoAtual: (evento) => set({ eventoAtual: evento }),
      
      clearEventoAtual: () => set({ eventoAtual: null }),
      
      setRole: (role) => set({ role }),
      
      setConfig: (config) => set((state) => ({
        config: { ...state.config, ...config }
      })),
      
      setAutenticado: (valor) => set({ autenticado: valor }),
      
      setAccessKey: (key) => set({ accessKey: key }),
      
      criarNovoJogo: async (casoId, selectedRole = 'mestre') => {
        const novoCaso = await carregarCaso(casoId)
        if (!novoCaso) return
        
        const pistasInicial = novoCaso.pistas.map(p => ({ ...p, revelada: false }))
        const eventosInicial = novoCaso.eventos.map(e => ({ ...e, ativo: false }))
        
        set({
          caso: { ...novoCaso, pistas: pistasInicial, eventos: eventosInicial },
          role: selectedRole,
          rodada: 1,
          tentativas: 0,
          pistasReveladas: [],
          eventosAtivos: [],
          silencias: [],
          gameOver: false,
          vitoria: null,
          screen: selectedRole === 'mestre' ? 'mestre' : 'detetive'
        })
      },
      
proximaRodada: () => {
        const state = get()
        
        const novaRodada = state.rodada + 1
        
        if (novaRodada > state.caso.rodadasMax) {
          set({ gameOver: true, vitoria: false })
          return
        }
        
        set({ 
          rodada: novaRodada,
          interrogatoriosRodada: []
        })
      },
      
      revelarPista: () => {
        const state = get()
        const pista = state.caso.pistas.find(p => 
          p.rodada === state.rodada && !p.revelada
        )
        
        if (!pista) return
        
        const pistas = state.caso.pistas.map(p =>
          p.id === pista.id ? { ...p, revelada: true } : p
        )
        
        const caso = { ...state.caso, pistas }
        const pistasReveladas = [...state.pistasReveladas, pista.texto]
        
        set({ caso, pistasReveladas })
        
        if (state.config.som) {
          try {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdH2IiYN/fXt7d3t4d3t3d3t4eHl5eHh4d3d3dnZ2dnZ2dnZ2dnZ2dXV1dXV3d3d3d3Z2dnZ2dnZ2dXV1dXV3d3d3d3Z2dnZ2dXV1dXV3d3d3')
            audio.volume = 0.3
            audio.play().catch(() => {})
          } catch (e) {}
        }
        
        const suspeitosQueMentiram = state.interrogatoriosRodada.filter(i => i.ementira === true)
        
        if (!state.eventoAtual && caso.eventos && caso.eventos.length > 0) {
          const eventoTestemunhaMentiu = caso.eventos.find(e => e.tipo === 'testemunha_mentiu' && e.rodada === state.rodada)
          
          if (suspeitosQueMentiram.length >= 2 && eventoTestemunhaMentiu) {
            const suspeitosMentiramIds = suspeitosQueMentiram.map(i => i.suspeitoId)
            const suspeitoEscolhido =suspeitosMentiramIds[Math.floor(Math.random() * suspeitosMentiramIds.length)]
            const suspeitoInfo = caso.suspeitos.find(s => s.id === suspeitoEscolhido)
            
            if (suspeitoInfo) {
              const eventoPersonalizado = {
                ...eventoTestemunhaMentiu,
                texto: `${suspeitoInfo.nome} (${suspeitoInfo.profissao}) mentiu durante o interrogatório! Suas respostas tinham contradições.`
              }
              set({ eventoAtual: eventoPersonalizado })
            }
          } else {
            const eventoRodada = caso.eventos.find(e => e.rodada === state.rodada && e.tipo !== 'testemunha_mentiu')
            if (eventoRodada && Math.random() < 0.4) {
              set({ eventoAtual: eventoRodada })
            }
          }
        }
      },
      
      penalizarGrupo: () => {
        const state = get()
        const novaTentativa = state.tentativas + 1
        
        set({ tentativas: novaTentativa })
        
        if (state.config.vibracao) {
          try { navigator.vibrate(200) } catch (e) {}
        }
        
        if (novaTentativa >= state.caso.accusationsMax) {
          set({ gameOver: true, vitoria: false })
        }
      },
      
      investigarLocal: (local) => {
        const state = get()
        if (local === state.caso.local) {
          return true
        }
        
        set((s) => ({ 
          rodada: Math.max(1, s.rodada - 1),
          pistasReveladas: [...s.pistasReveladas, `O local "${local}" não tem informações úteis.`]
        }))
        
        return false
      },
      
      interrogarSuspeito: (suspeitoId) => {
        const state = get()
        const caso = state.caso
        
        const suspeitoInfo = caso.suspeitos.find(s => s.id === suspeitoId)
        if (!suspeitoInfo) {
          return { 
            tipo: 'erro', 
            mensagem: 'Suspeito não encontrado.',
            icon: '❓'
          }
        }
        
const nomeSuspeito = suspeitoInfo.nome
        const isCulpado = suspeitoId === caso.culpadoId
        const jaSilenciado = state.silencias.includes(suspeitoId)
        
        if (jaSilenciado) {
          return { 
            tipo: 'silencio', 
            mensagem: `${nomeSuspeito} se recusa a falar mais.`,
            icon: '🤐'
          }
        }
        
        const silencias = [...state.silencias, suspeitoId]
        set({ silencias })
        
        if (state.config.vibracao) {
          try { navigator.vibrate(100) } catch (e) {}
        }
        
        if (caso.interrogatorios && caso.interrogatorios.length > 0) {
          const interrogar = caso.interrogatorios.find(i => i.suspeitoId === suspeitoId)
          if (interrogar && interrogar.perguntas && interrogar.perguntas.length > 0) {
            const perguntaObj = pickRandom(interrogar.perguntas)
            
            const novoInterrogatorio = {
              suspeitoId,
              ementira: perguntaObj.ementira
            }
            const novosInterrogatoriosRodada = [...state.interrogatoriosRodada, novoInterrogatorio]
            set({ interrogatoriosRodada: novosInterrogatoriosRodada })
            
            return {
              tipo: isCulpado ? 'culpado' : 'inocente',
              pergunta: perguntaObj.pergunta,
              mensagem: perguntaObj.resposta,
              ementira: perguntaObj.ementira,
              icon: isCulpado ? '😰' : '💬'
            }
          }
        }
        
        if (isCulpado) {
          const outrosSuspeitos = caso.suspeitos
            .filter(s => s.id !== caso.culpadoId && s.id !== suspeitoId)
            .map(s => s.nome)
          
          const outrosLocais = caso.locais.filter(l => l !== caso.local)
          
          const nomeCulpado = caso.culpado.split(' - ')[0]
          const nomeSuspeitoApontado = outrosSuspeitos.length > 0 
            ? pickRandom(outrosSuspeitos).split(' - ')[0] 
            : 'outra pessoa'
          const localFalso = pickRandom(outrosLocais)
          
          const mentiras = [
            `Eu vi ${nomeSuspeitoApontado} no ${localFalso} naquela noite!`,
            `Não sei de nada... mas ouvi dizer que ${nomeSuspeitoApontado} tinha problemas com a vítima.`,
            `Eu estava no ${localFalso} a noite toda, pode perguntar lá!`,
            `Acho que o problema é com ${nomeSuspeitoApontado}, ele sempre mexia nas coisas.`,
            `Não fui eu! Vi a vítima conversando com ${nomeSuspeitoApontado} horas antes.`
          ]
          
          return { 
            tipo: 'culpado', 
            mensagem: pickRandom(mentiras),
            icon: '😰'
          }
        }
        
        const nomeCulpado = caso.culpado.split(' - ')[0]
        
        const outrasPistas = [
          `Tenho certeza que vi ${nomeCulpado} andando pelo corredor às pressas.`,
          `Eu conversei com ${nomeCulpado} mais cedo, ele parecia muito nervoso.`,
          `Acho que o problema não está em mim... mas vi ${nomeCulpado} com algo na mão.`,
          `Posso confirmar que estava no ${pickRandom(caso.locais)} durante o horário do crime.`,
          `${nomeCulpado} me deve um favor, não vou contar o que sei...`,
          `Não vi nada, mas ouvi discussões entre ${nomeCulpado} e a vítima.`,
          `Sei que não fui eu. Vi ${nomeCulpado} saindo do local do crime.`
        ]
        
        return { 
          tipo: 'inocente', 
          mensagem: pickRandom(outrasPistas),
          icon: '💬'
        }
      },
      
      fazerAcusacao: (acusacao) => {
        const { caso, tentativas } = get()
        
        const acertoCulpado = acusacao.culpado === caso.culpado
        const acertoLocal = acusacao.local === caso.local
        const acertoObjeto = acusacao.objeto === caso.objeto
        
        const acertos = [acertoCulpado, acertoLocal, acertoObjeto].filter(Boolean).length
        
        const novaTentativa = tentativas + 1
        set({ tentativas: novaTentativa })
        
        if (acertoCulpado && acertoLocal && acertoObjeto) {
          set({ gameOver: true, vitoria: true })
          return { victory: true, acertos: 3 }
        }
        
        const ultimas = [...get().ultimasAcusacoes, {
          tentativa: novaTentativa,
          ...acusacao,
          acertos: acertos
        }]
        set({ ultimasAcusacoes: ultimas })
        
        if (novaTentativa >= caso.accusationsMax) {
          set({ gameOver: true, vitoria: false })
        }
        
        if (get().config.vibracao && acertos < 3) {
          try { navigator.vibrate([100, 50, 100]) } catch (e) {}
        }
        
        return { victory: false, acertos }
      },
      
      revelarSolucao: () => {
        set({ screen: 'solucao' })
      },
      
      setPistasReveladas: (pistas) => set({ pistasReveladas: pistas }),
      
      removerPista: () => {
        const { pistasReveladas, caso } = get()
        if (pistasReveladas.length > 0 && caso) {
          const novasPistas = pistasReveladas.slice(0, -1)
          set({ pistasReveladas: novasPistas })
        }
      },
      
      indicarCulpado: (suspeitoId) => {
        const state = get()
        const caso = state.caso
        
        const suspeitoInfo = caso.suspeitos.find(s => s.id === suspeitoId)
        const isCulpado = suspeitoInfo && suspeitoInfo.nome === caso.culpado
        
        if (isCulpado) {
          set({ gameOver: true, vitoria: true })
          return { correto: true }
        } else {
          set({ gameOver: true, vitoria: false })
          return { correto: false }
        }
      },
      
      setTempoRestante: (tempo) => set({ tempoRestante: tempo }),
      
      tick: () => set((state) => {
        if (state.isPaused || state.gameOver) return {}
        if (state.tempoRestante <= 0) return { tempoRestante: 300 } 
        return { tempoRestante: state.tempoRestante - 1 }
      }),
      
      togglePause: () => set((state) => ({ isPaused: !state.isPaused })),
    }),
    {
      name: 'caso-oculto-storage'
    }
  )
)

function pickRandom(array) {
  return array[Math.floor(Math.random() * array.length)]
}