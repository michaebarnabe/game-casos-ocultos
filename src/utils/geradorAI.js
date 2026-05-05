const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY || ''
import { useGameStore } from '../store/gameStore'
import { invalidarCache } from '../cases'
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions'

const MODELO_CASO = `
Crie um caso para o jogo "Caso Oculto" em formato JSON EXATO (sem markdown, sem texto adicional).

Requisitos do JSON:
- id: formato "caso-XXX" (número sequencial)
- titulo: título chamativo em português
- categoria: categoria do crime. USE APENAS UMA PALAVRA SIMPLES (Ex: Assassinato, Sequestro, Roubo, Crime, Misterio). NUNCA use underscores ou nomes compostos complexos.
- nivel: nível de dificuldade (facil, medio, dificil, extremo)
- resumo: 2-3 frases contando a história (em português)
- crime: tipo do crime
- culpado: nome completo do culpado (deve ser o primeiro na lista de suspeitos)
- culpadoId: "sus-001" (sempre, pois é o primeiro suspeito)
- profissaoCulpado: profissão do culpado
- local: local do crime (deve ser o primeiro na lista de locais)
- objeto: objeto relacionado ao crime
- motivo: motivo do crime
- cenaCrime: objeto contendo:
  - descricaoGeral: Texto rico (2 parágrafos) descrevendo o local, clima, cheiros e visual da cena do crime. Deve incluir detalhes atmosféricos e algumas pistas falsas (red herrings) para confundir.
  - detalhesOcultos: Array de 3-4 strings com informações que o Mestre só deve revelar se os detetives "investigarem a fundo" ou usarem equipamentos específicos.
- suspeitos: array de 6 objetos com id, nome e profissao (primeiro é sempre o culpado)
- locais: array de 6 locais diferentes
- objetos: array de 6 objetos diferentes
- pistas: array de 8 pistas (cada uma com id, texto e rodada 1-8)
- eventos: array de 3 eventos dinâmicos com informações específicas:
  - testemunha_mentiu: deve informar QUAL suspeito mentiu e SOBRE O QUE (ex: "Dr. Carlos mentiu sobre onde estava na noite do crime!")
  - documento_apareceu: deve informar QUE documento, ONDE apareceu, e QUE informação relevante contém
  - revelacao_chocante: deve informar QUAL revelação sobre o culpado, local ou objeto do crime
  - CADA evento deve ter: tipo, texto detalhado (com informações específicas do caso), rodada aleatória entre 3-7 (não sequencial)
- interrogatorios: array de 6 objetos (um para cada suspeito), cada um com:
  - suspeitoId: ID do suspeito
  - atitude: "fala" ou "se_nega" (distribua aleatoriamente, mas o CULPADO e pelo menos 3 inocentes devem falar. Alguns podem se negar para dificultar).
  - mensagemNegativa: se atitude for "se_nega", uma frase curta e grossa recusando falar.
  - perguntas: array de 3 com pergunta, resposta, ementira. CULPADO mente (ementira: true), INOCENTES dizem verdade (ementira: false).
- promptVisual: Um prompt detalhado (em INGLÊS) para um gerador de imagens IA. Deve ser extremamente descritivo, estilo noir cinematográfico, fotorealista, 8k, iluminação dramática, focado nos detalhes da cena do crime descrita.
- rodadasMax: 8
- accusationsMax: 3

Todos os textos devem ser em português brasileiro.
Siga exatamente o modelo de JSON abaixo, sem adicionar campos extras:
`

/**
 * Gera um novo caso usando a API DeepSeek.
 * @param {number} numeroCaso - Número sequencial do caso.
 * @param {function} onProgress - Callback(step, percent, log) para atualizar UI.
 *   step: 'ai' | 'imagem' | 'salvando' | 'concluido'
 *   percent: 0-100
 *   log: string message to display
 */
export async function gerarCasoDeepSeek(numeroCaso, onProgress = () => {}) {
  console.log('INICIANDO gerarCasoDeepSeek', numeroCaso)

  const niveis = ['facil', 'medio', 'dificil', 'extremo']
  const categoriasBase = ['assassinato', 'sequestro', 'roubo', 'misterio', 'engano', 'terror', 'espionagem']
  
  const nivelSorteado = niveis[Math.floor(Math.random() * niveis.length)]
  const categoriaSorteada = Math.random() > 0.2 
    ? categoriasBase[Math.floor(Math.random() * categoriasBase.length)]
    : 'uma nova categoria criativa de sua escolha'

  const promptFinal = `${MODELO_CASO}
  
  INSTRUÇÃO CRÍTICA DEDifficulty:
  - Nível de dificuldade OBRIGATÓRIO: ${nivelSorteado.toUpperCase()}
  - Categoria do caso: ${categoriaSorteada}
  - ID do caso: caso-${numeroCaso.toString().padStart(3, '0')}

  Crie um caso TOTALMENTE ORIGINAL e desafiador. Se o nível for DIFICIL ou EXTREMO, as pistas devem ser mais enigmáticas e o culpado deve ter um álibi mais complexo.`

  try {
    // ── ETAPA 1: Consultar a IA ─────────────────────────────────────────────
    onProgress('ai', 5, 'Acessando arquivos confidenciais da agência...')

    // Simulate incremental progress while awaiting the slow AI call
    let aiPct = 5
    const aiTicker = setInterval(() => {
      if (aiPct < 55) {
        aiPct += Math.random() * 3
        const logs = [
          'Analisando padrões criminais...',
          'Montando perfil dos suspeitos...',
          'Cruzando registros do banco de dados...',
          'Verificando histórico das testemunhas...',
          'Construindo linha do tempo do crime...',
          'Gerando alibis e contradições...',
        ]
        onProgress('ai', Math.min(aiPct, 55), logs[Math.floor(aiPct / 10) % logs.length])
      }
    }, 1800)

    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: 'Você é um assistente especializado em criar cenários de jogos de investigação. Sempre responda apenas com JSON válido, sem markdown, sem texto adicional.'
          },
          {
            role: 'user',
            content: promptFinal
          }
        ],
        temperature: 1.0,
        max_tokens: 5000
      })
    })

    clearInterval(aiTicker)

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error?.message || 'Erro na API')
    }

    onProgress('ai', 60, 'Dossiê do caso recebido. Validando dados...')

    const data = await response.json()
    const content = data.choices[0].message.content.trim()
    
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('Formato JSON não encontrado na resposta')
    }

    const caso = JSON.parse(jsonMatch[0])
    caso.id = `caso-${numeroCaso.toString().padStart(3, '0')}`
    caso.culpadoId = 'sus-001'
    
    const isDev = import.meta.env.DEV
    const slug = caso.titulo
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    
    caso.arquivoNome = `${caso.id}-${slug}.json`

    // ── ETAPA 2: Gerar e salvar imagem ────────────────────────────────────
    onProgress('imagem', 65, `Fotografando a cena do crime: "${caso.titulo}"...`)
    
    if (caso.promptVisual) {
      try {
        const imageFileName = `${caso.id}-scena.jpg`
        const polliUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(caso.promptVisual + " cinematic noir photography, highly detailed, photorealistic, 8k, masterpiece")}?width=1024&height=1024&model=flux&nologo=true&seed=${Math.floor(Math.random() * 10000)}`
        
        // Tick progress while image generates
        let imgPct = 65
        const imgTicker = setInterval(() => {
          if (imgPct < 82) {
            imgPct += 1.5
            onProgress('imagem', Math.min(imgPct, 82), 'Revelando foto da cena do crime...')
          }
        }, 1200)

        const imgSaveUrl = isDev ? 'http://localhost:3001/api/salvar-imagem' : '/api/salvar-imagem'
        const { accessKey } = useGameStore.getState()
        const key = accessKey || import.meta.env.VITE_ACCESS_SECRET || ''
        
        const imgResp = await fetch(imgSaveUrl, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'x-access-key': key
          },
          body: JSON.stringify({ 
            imageUrl: polliUrl,
            fileName: imageFileName
          })
        })
        
        clearInterval(imgTicker)

        if (!imgResp.ok) {
          const imgErr = await imgResp.text()
          console.error('Erro resposta servidor R2:', imgErr)
          caso.imagemUrl = polliUrl
          onProgress('imagem', 83, 'Imagem arquivada localmente (fallback).')
        } else {
          const baseUrl = isDev ? 'http://localhost:3001' : window.location.origin
          caso.imagemUrl = `${baseUrl}/api/imagem/imagens/${imageFileName}`
          onProgress('imagem', 85, 'Foto da cena arquivada no cofre da agência.')
        }
      } catch (imgError) {
        console.error('Erro crítico ao salvar imagem no R2:', imgError)
        onProgress('imagem', 83, 'Imagem indisponível, continuando...')
      }
    }

    // ── ETAPA 3: Salvar JSON ──────────────────────────────────────────────
    onProgress('salvando', 88, 'Lacrado e arquivado no banco de dados da agência...')

    const saveUrl = isDev ? 'http://localhost:3001/api/salvar-caso' : '/api/salvar-caso'
    const { accessKey } = useGameStore.getState()
    const key = accessKey || import.meta.env.VITE_ACCESS_SECRET || ''

    const saveResponse = await fetch(saveUrl, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-access-key': key
      },
      body: JSON.stringify(caso)
    })

    if (!saveResponse.ok) {
      const errText = await saveResponse.text()
      throw new Error('Erro ao salvar: ' + errText)
    }
    
    const saveResult = await saveResponse.json()
    console.log('Caso salvo:', saveResult)

    // Invalida o cache para que loadCasos() busque a lista atualizada do servidor
    invalidarCache()
    
    onProgress('concluido', 100, `Caso "${caso.titulo}" registrado com sucesso.`)
    
    return caso

  } catch (error) {
    console.error('Erro completo:', error)
    onProgress('erro', 0, `Erro: ${error.message || 'Falha desconhecida'}`)
    throw new Error(error.message || error.toString() || 'Erro ao gerar caso')
  }
}