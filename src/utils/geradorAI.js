const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY || ''
import { useGameStore } from '../store/gameStore'
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions'

const MODELO_CASO = `
Crie um caso para o jogo "Caso Oculto" em formato JSON EXATO (sem markdown, sem texto adicional).

Requisitos do JSON:
- id: formato "caso-XXX" (número sequencial)
- titulo: título chamativo em português
- categoria: categoria do crime (ex: assassinato, sequestro, terror, etc.)
- nivel: nível de dificuldade (facil, medio, dificil, extremo)
- resumo: 2-3 frases contando a história (em português)
- crime: tipo do crime
- culpado: nome completo do culpado (deve ser o primeiro na lista de suspeitos)
- culpadoId: "sus-001" (sempre, pois é o primeiro suspeito)
- profissaoCulpado: profissão do culpado
- local: local do crime (deve ser o primeiro na lista de locais)
- objeto: objeto relacionado ao crime
- motivo: motivo do crime
- suspeitos: array de 6 objetos com id, nome e profissao (primeiro é sempre o culpado)
- locais: array de 6 locais diferentes
- objetos: array de 6 objetos diferentes
- pistas: array de 8 pistas (cada uma com id, texto e rodada 1-8)
- eventos: array de 3 eventos dinâmicos com informações específicas:
  - testemunha_mentiu: deve informar QUAL suspeito mentiu e SOBRE O QUE (ex: "Dr. Carlos mentiu sobre onde estava na noite do crime!")
  - documento_apareceu: deve informar QUE documento, ONDE apareceu, e QUE informação relevante contém
  - revelacao_chocante: deve informar QUAL revelação sobre o culpado, local ou objeto do crime
  - CADA evento deve ter: tipo, texto detalhado (com informações específicas do caso), rodada aleatória entre 3-7 (não sequencial)
- interrogatorios: array de 6 objetos (um para cada suspeito), cada um com suspeitoId e perguntas (array de 3 com pergunta, resposta, ementira). CULPADO mente (ementira: true), INOCENTES dizem verdade (ementira: false)
- rodadasMax: 8
- accusationsMax: 3

Todos os textos devem ser em português brasileiro.
Siga exatamente o modelo de JSON abaixo, sem adicionar campos extras:
`

export async function gerarCasoDeepSeek(numeroCaso) {
  console.log('INICIANDO gerarCasoDeepSeek', numeroCaso)
  const prompt = `${MODELO_CASO}

Exemplo de saída esperada:
{
  "id": "caso-${numeroCaso.toString().padStart(3, '0')}",
  "titulo": "O Homicídio da Mansão da Serra",
  "categoria": "assassinato",
  "nivel": "medio",
  "resumo": "Na noite de tempestade, o magnate foi encontrado morto em seu escritório. A polícia foi chamada imediatamente, mas as circunstâncias são obscuras.",
  "crime": "assassinato",
  "culpado": "Dr. Ricardo Torres",
  "culpadoId": "sus-001",
  "profissaoCulpado": "Médico pessoal",
  "local": "Mansão da Serra",
  "objeto": "Xingling de prata",
  "motivo": "O suspeito descobriu uma fraude e queria silenciar a vítima.",
  "suspeitos": [
    { "id": "sus-001", "nome": "Dr. Ricardo Torres", "profissao": "Médico pessoal" },
    { "id": "sus-002", "nome": "Sra. Clara Oliveira", "profissao": "Esposa da vítima" },
    { "id": "sus-003", "nome": "Sr. Bruno Silva", "profissao": "Empregado pessoal" },
    { "id": "sus-004", "nome": "Dra. Fernanda Alves", "profissao": "Advogada" },
    { "id": "sus-005", "nome": "Comandante Pedro Santos", "profissao": "Amigo íntimo" },
    { "id": "sus-006", "nome": "Sra. Marina Costa", "profissao": "Ex-namorada" }
  ],
  "locais": ["Mansão da Serra", "Clube Privado", "Hotel Luxo", "Teatro Antigo", "Museu Regional", "Restaurante Francês"],
  "objetos": ["Xingling de prata", "Veneno", "Revólver", "Corda", "Tesoura", "Martelo"],
  "pistas": [
    { "id": "pista-1", "texto": "O médico entrou no escritório minutos antes da morte.", "rodada": 1 },
    { "id": "pista-2", "texto": "Uma seringa foi encontrada quebrada perto da janela.", "rodada": 2 },
    { "id": "pista-3", "texto": "O exame revelou vestígios de medicamento raro.", "rodada": 3 },
    { "id": "pista-4", "texto": "Um artigo sobre fraude médica foi encontrado na mesa.", "rodada": 4 },
    { "id": "pista-5", "texto": "A esposa tinha um álibi duvidoso.", "rodada": 5 },
    { "id": "pista-6", "texto": "O médico foi visto queimando documentos.", "rodada": 6 },
    { "id": "pista-7", "texto": "A câmera foi desativada minutos antes do crime.", "rodada": 7 },
    { "id": "pista-8", "texto": "O testamento foi modificado dias antes da morte.", "rodada": 8 }
  ],
  "eventos": [
    { "id": "evento-1", "tipo": "testemunha_mentiu", "texto": "A Dra. Fernanda mentiu! Durante o interrogatório ela disse que estava no tribunal às 22h, mas as câmeras do estacionamento mostram seu carro leaving o prédio às 19h.", "rodada": 4 },
    { "id": "evento-2", "tipo": "documento_apareceu", "texto": "Um documento apareceu! Um contrato de seguro de vida no valor de R$ 2 milhões foi encontrado na gaveta da vítima, com data de emissão dois dias antes do crime. O beneficiário era o Dr. Ricardo Torres.", "rodada": 6 },
    { "id": "evento-3", "tipo": "revelacao_chocante", "texto": "Revelação chocante! O DNA encontrado sob as unhas da vítima pertenece ao Dr. Ricardo Torres, o médico pessoal. Ele foi o último a entrar no escritório.", "rodada": 7 }
  ],
  "interrogatorios": [
    {
      "suspeitoId": "sus-001",
      "perguntas": [
        { "pergunta": "Onde estava na noite do crime?", "resposta": "Eu estava no meu consultório preparando uma palestra sobre tratamentos. Pode verificar minha agenda.", "ementira": true },
        { "pergunta": "Conhecia a vítima há muito tempo?", "resposta": "Sim, éramos colegas de universidade, mas ultimamente só nos falávamos em reuniões sociais.", "ementira": false },
        { "pergunta": "Notou algo estranho naquela noite?", "resposta": "Não, só soube do ocorrido quando a polícia me chamou.", "ementira": true }
      ]
    },
    {
      "suspeitoId": "sus-002",
      "perguntas": [
        { "pergunta": "Onde estava na noite do crime?", "resposta": "Estava em casa, assistindo televisão. Meu marido confirmou.", "ementira": false },
        { "pergunta": "Seu marido tinha inimigos?", "resposta": "Ele era uma pessoa muito querida, não consigo imaginar quem teria motivação.", "ementira": true },
        { "pergunta": "Notou algo estranho nos últimos dias?", "resposta": "Ele parecia preocupado com algo, mas disse que era só trabalho.", "ementira": false }
      ]
    },
    {
      "suspeitoId": "sus-003",
      "perguntas": [
        { "pergunta": "Qual era sua função na mansão?", "resposta": "Cuidados gerais, manutenção, jardinagem. Tudo que precisasse ser feito.", "ementira": false },
        { "pergunta": "Viu algo suspeito naquele dia?", "resposta": "Não, estava na área externa o tempo todo, cortando a grama.", "ementira": false },
        { "pergunta": "Conhecia bem a vítima?", "resposta": "Trabalhava lá há três anos, mas éramos apenas relação de trabalho.", "ementira": false }
      ]
    },
    {
      "suspeitoId": "sus-004",
      "perguntas": [
        { "pergunta": "Qual sua relação com a vítima?", "resposta": "Era o advogado pessoal dele há cinco anos.", "ementira": false },
        { "pergunta": "Havia algum testamento recente?", "resposta": "Sim, ele modificou o testamento há duas semanas, mas os detalhes são confidenciais.", "ementira": true },
        { "pergunta": "A vítima seemed preocupada com algo?", "resposta": "Estava ansioso por uma reunião importante, mas não sei detalhes.", "ementira": true }
      ]
    },
    {
      "suspeitoId": "sus-005",
      "perguntas": [
        { "pergunta": "Como conhecia a vítima?", "resposta": "Somos amigos há décadas, desde o exército. Nos encontrávamos toda semana.", "ementira": false },
        { "pergunta": "Estava na cidade naquela noite?", "resposta": "Sim, mas estava em um jantar de negócios que terminou muito tarde.", "ementira": true },
        { "pergunta": "Notou alguma mudança no comportamento dele?", "resposta": "Andava mais quieto ultimamente, mas achei que fosse pressão do trabalho.", "ementira": false }
      ]
    },
    {
      "suspeitoId": "sus-006",
      "perguntas": [
        { "pergunta": "Qual sua relação com a vítima?", "resposta": "Terminamos o namoro há seis meses, mas continuamos amigos.", "ementira": false },
        { "pergunta": "Onde estava na noite do crime?", "resposta": "Em casa, trabalhando no meu projeto de arte. Tenho comprovantes.", "ementira": false },
        { "perposta": "A vítima tinha algum segredo?", "resposta": "Não que eu soubesse. Tínhamos uma relação bastante aberta.", "ementira": true }
      ]
    }
  ],
  "rodadasMax": 8,
  "accusationsMax": 3
}

  const niveis = ['facil', 'medio', 'dificil', 'extremo']
  const categoriasBase = ['assassinato', 'sequestro', 'roubo', 'misterio', 'engano', 'terror', 'espionagem']
  
  const nivelSorteado = niveis[Math.floor(Math.random() * niveis.length)]
  const categoriaSorteada = Math.random() > 0.2 
    ? categoriasBase[Math.floor(Math.random() * categoriasBase.length)]
    : 'uma nova categoria criativa de sua escolha'

  const promptFinal = `${MODELO_CASO}
  
  INSTRUÇÃO ADICIONAL:
  - Categoria do caso: ${categoriaSorteada}
  - Nível de dificuldade: ${nivelSorteado}
  - ID do caso: caso-${numeroCaso.toString().padStart(3, '0')}

  Crie um caso TOTALMENTE ORIGINAL, ÚNICO e IMPACTANTE seguindo estas diretrizes.`

  try {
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


    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error?.message || 'Erro na API')
    }

    const data = await response.json()
    const content = data.choices[0].message.content.trim()
    
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('Formato JSON não encontrado na resposta')
    }

    const caso = JSON.parse(jsonMatch[0])
    caso.id = `caso-${numeroCaso.toString().padStart(3, '0')}`
    caso.culpadoId = 'sus-001'
    
    const port = window.location.port
    const isDev = port === '5173' || port === '5174' || port === '5175'
    const slug = caso.titulo
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    
    caso.arquivoNome = `${caso.id}-${slug}.json`
    
    const saveUrl = isDev 
      ? 'http://localhost:3001/api/salvar-caso' 
      : '/api/salvar-caso'
    
    console.log('Salvando caso como:', caso.arquivoNome)
    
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
    
    return caso

  } catch (error) {
    console.error('Erro completo:', error)
    throw new Error(error.message || error.toString() || 'Erro ao gerar caso')
  }
}