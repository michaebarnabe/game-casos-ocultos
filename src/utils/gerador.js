export const CRIMES = [
  'assassinato',
  'sequestro',
  'roubo',
  'mentira',
  'misterio'
]

export const NIVEL = [
  'medio',
  'dificil',
  'extremo'
]

export const PERSONAGENS = [
  { nome: 'Dra. Helena Cruz', profissao: 'Médica' },
  { nome: 'Sr. Ricardo Silva', profissao: 'Empresário' },
  { nome: 'Sra. Marina Oliveira', profissao: 'Advogada' },
  { nome: 'Comandante Pedro Santos', profissao: 'Policial' },
  { nome: 'Chef Antoine Dubois', profissao: 'Cozinheiro' },
  { nome: 'Dona Gertrudes Lima', profissao: 'Aposentada' },
  { nome: 'Jornalista Bruno Melo', profissao: 'Jornalista' },
  { nome: 'Professor Jonas Reis', profissao: 'Professor' },
  { nome: 'Sra. Fernanda Alves', profissao: 'Atriz' },
  { nome: 'Dr. Fabio Torres', profissao: 'Advogado' },
  { nome: 'Capitão Mario Souza', profissao: 'Militar' },
  { nome: 'Sra. Isabella Campos', profissao: 'Designer' },
  { nome: 'Sr. José Carlos Pereira', profissao: 'Carteiro' },
  { nome: 'Dra. Tatiana Lopes', profissao: 'Cientista' },
  { nome: 'Sr. Andre Fonseca', profissao: 'Motorista' },
  { nome: 'Sra. Patricia Novaes', profissao: 'Chef' },
  { nome: 'Dr. Gustavo Henrique', profissao: 'Dentista' },
  { nome: 'Sra. Aline Batista', profissao: 'Piloto' },
  { nome: 'Sr. Vinicius Castro', profissao: 'Fotógrafo' },
  { nome: 'Dra. Monica Rezende', profissao: 'Psiquiatra' },
]

export const LOCAIS = [
  'Mansão da Serra',
  'Clube Privado',
  'Hotel Luxo',
  'Teatro Antigo',
  'Museu Regional',
  'Restaurante Francês',
  'Estação de Trem',
  'Biblioteca Pública',
  'Casa deshow',
  'Praça Central',
  'Loja de Antigüidades',
  'Escola Abandonada',
  'Fábrica Velha',
  'Pousada da Serra',
  'Cemitério Antigo',
  'Cinema Retrô',
  'Galeria de Arte',
  'Bar do Porto',
  'Hotel Bandeirantes',
  'Castelo Histórico',
]

export const OBJETOS = [
  'Faca de cozinha',
  'Veneno',
  'Revólver',
  'Corda',
  'Tesoura',
  'Martelo',
  'Copo contaminado',
  'Medicação',
  'Faca de carta',
  'Borrifador',
  'Estatueta',
  'Livro envenenado',
  'Fio elétrico',
  'Garrafa de vinho',
  'Pena de peso',
  'Luva envenenada',
  'Bengala oca',
  'Quadro valioso',
  'Diamante',
  'Relógio antigo',
]

export const MOTIVOS = [
  'Dinheiro (herança)',
  'Dinheiro (dívidas)',
  'Dinheiro (extorsão)',
  'Paixão não correspondida',
  'Vingança',
  'Ciúmes',
  'Inveja profissional',
  'Segredo vergonhoso',
  'Testemunha de crime',
  'Competição',
  'Herança milionária',
  'Despedida de emprego',
  'Divórcio litigioso',
  'Sequestro',
  'Traição conjugal',
  'Mentira fatal',
  'Blackmail',
  'Depósito bancário',
  'Posição política',
  'Amizade rompida',
]

export const PISTAS_BASE = [
  'O suspeito foi visto saindo às pressas do local.',
  'Uma testemunha ouviu uma discussão alta.',
  'O objeto do crime estava不见了.',
  'Há marcas de arrastamento no chão.',
  'O suspeito tinha um álibi frágil.',
  'Uma fotografia foi rasgada ao meio.',
  'O criminoso deixou um objeto pessoal.',
  'Há sinais de luta no local.',
  'A vítima recebeu uma carta misteriosa.',
  'O suspeitos tinha motivo oculto.',
  'Uma janela estava entreaberta.',
  'O reloj marcava uma hora estranha.',
  'Uma criança viu algo suspeito.',
  'O chão tinha uma poça mysteriosa.',
  'Uma porta estava trancada por dentro.',
]

export const EVENTOS_BASE = [
  { tipo: 'testemunha_mentiu', texto: 'Uma testemulha可靠 revelou estar mentindo!' },
  { tipo: 'pista_sumiu', texto: 'Uma pista importante desapareceu!' },
  { tipo: 'suspeito_fugiu', texto: 'Um dos suspeitos fugiu da cidade!' },
  { tipo: 'documento_apareceu', texto: 'Um documento importante apareceu!' },
  { tipo: 'revelacao_chocante', texto: 'Uma revelação shocking mudou tudo!' },
  { tipo: 'interrogatorio', texto: 'O suspeito chamado ficou em silêncio!' },
]

function shuffleArray(array) {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function pickRandom(array) {
  return array[Math.floor(Math.random() * array.length)]
}

function pickMultiple(array, count) {
  return shuffleArray(array).slice(0, count)
}

function generateId() {
  return Math.random().toString(36).substring(2, 10).toUpperCase()
}

export function gerarCaso(nivel, tema) {
  const crimeType = tema === 'aleatorio' ? pickRandom(CRIMES) : tema
  
  const culpado = pickRandom(PERSONAGENS)
  const outrosPersonagens = PERSONAGENS.filter(p => p.nome !== culpado.nome)
  const suspeitos = shuffleArray(outrosPersonagens).slice(0, 5).map(p => p.nome)
  suspeitos.push(culpado.nome)
  
  const locais = pickMultiple(LOCAIS, 6)
  const localCrime = pickRandom(locais)
  
  const objetos = pickMultiple(OBJETOS, 6)
  const objetoCrime = pickRandom(objetos)
  
  const motivo = pickRandom(MOTIVOS)
  
  const pistasRaw = pickMultiple(PISTAS_BASE, 8)
  const pistas = pistasRaw.map((texto, idx) => ({
    id: `pista-${idx + 1}`,
    texto,
    rodada: idx + 1,
    revelada: false
  }))
  
  const eventos = pickMultiple(EVENTOS_BASE, 3).map((evt, idx) => ({
    ...evt,
    id: `evento-${idx + 1}`,
    rodada: Math.floor(Math.random() * 3) + 4,
    ativo: false
  }))
  
  const titulos = {
    assassinato: 'O Homicídio da Serra',
    sequestro: 'O Seqüestro Misterioso',
    robo: 'O Grande Roubo',
    mentira: 'A Mentira Fatal',
    misterio: 'O Mistério Incógnito'
  }
  
  return {
    id: generateId(),
    titulo: titulos[crimeType] || 'Caso Misterioso',
    nivel,
    crime: crimeType,
    culpado: culpado.nome,
    profissaoCulpado: culpado.profissao,
    local: localCrime,
    objeto: objetoCrime,
    motivo,
    sospechosos: suspeitos,
    locais: locais,
    objetos: objetos,
    pistas,
    eventos,
    rodadasMax: nivel === 'extremo' ? 6 : nivel === 'dificil' ? 7 : 8,
    accusationsMax: nivel === 'extremo' ? 1 : nivel === 'dificil' ? 2 : 3,
    createdAt: Date.now()
  }
}