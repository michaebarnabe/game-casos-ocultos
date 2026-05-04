import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Button, Card } from '../components/UI'
import noirBg from '../assets/noir-bg.png'

export default function TutorialScreen() {
  const { setScreen } = useGameStore()
  
  const sections = [
    {
      title: 'O OBJETIVO',
      content: 'Um crime terrível foi cometido nas sombras da cidade. Um jogador será o Mestre (que detém a verdade) e os outros serão os Detetives. O objetivo dos detetives é descobrir o Culpado, o Local e o Objeto do crime em até 8 rodadas.'
    },
    {
      title: 'FUNÇÃO: O MESTRE',
      content: 'O Mestre deve ler todo o dossiê gerado. Ele conduz a narrativa, descreve a cena do crime e libera pistas conforme as rodadas avançam. O Mestre não pode mentir sobre as pistas, mas pode ser enigmático. Ele deve gerenciar os eventos dinâmicos (como testemunhas que mentem) para manter o desafio.'
    },
    {
      title: 'FUNÇÃO: DETETIVES',
      content: 'Os detetives trabalham em conjunto. Eles analisam as pistas, interrogam os suspeitos (através do Mestre) e decidem quais locais investigar. O trabalho em equipe é vital: discutam suas teorias abertamente antes de tomar decisões.'
    },
    {
      title: 'FLUXO DO JOGO',
      content: 'O jogo avança em rodadas. Em cada rodada, o Mestre revela uma nova pista. Os detetives podem então escolher um local para investigar ou um suspeito para interrogar. Atenção: algumas ações podem gastar rodadas extras se forem inúteis!'
    },
    {
      title: 'A ACUSAÇÃO FINAL',
      content: 'A qualquer momento, os detetives podem lançar uma Acusação Formal. Eles devem apontar o Culpado, o Local e o Objeto. Se errarem, o jogo perde 2 rodadas. Se o tempo chegar à rodada 8 e ninguém for preso, o culpado escapa e todos perdem.'
    },
    {
      title: 'DICAS DE OURO',
      content: '• Pistas ocultas são fundamentais: pressione o Mestre por detalhes. • Nem todo mundo diz a verdade: o culpado sempre mentirá nos interrogatórios. • Use o mapa com sabedoria para encontrar conexões entre os suspeitos e os locais.'
    }
  ]

  return (
    <div className="relative min-h-screen p-6 pb-24 overflow-x-hidden bg-noir-black">
      {/* Background with overlay */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${noirBg})` }}
      >
        <div className="absolute inset-0 bg-noir-black/90 backdrop-blur-sm" />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative z-10 max-w-2xl mx-auto"
      >
        <header className="text-center mb-12 pt-6">
          <motion.div
            initial={{ y: -20 }}
            animate={{ y: 0 }}
            className="inline-block border-b border-noir-gold/30 pb-3 px-16 mb-4"
          >
            <h2 
              className="text-4xl font-bold tracking-[0.25em] text-noir-gold"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              COMO JOGAR
            </h2>
          </motion.div>
          <p className="text-white/40 text-[10px] uppercase tracking-[0.4em] font-medium">
            Regulamento Geral da Agência
          </p>
        </header>
        
        <div className="space-y-8">
          {sections.map((section, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="relative pl-6 border-l border-noir-gold/20">
                <h3 
                  className="text-noir-gold text-sm font-bold tracking-[0.2em] mb-3 uppercase"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  {section.title}
                </h3>
                <Card variant="glass" className="p-5">
                  <p className="text-sm text-white/70 leading-relaxed text-justify">
                    {section.content}
                  </p>
                </Card>
                {/* Decorative bullet */}
                <div className="absolute top-1 -left-[5px] w-2.5 h-2.5 bg-noir-gold rotate-45 border border-noir-black shadow-[0_0_8px_rgba(184,155,114,0.5)]" />
              </div>
            </motion.div>
          ))}
        </div>
        
        <div className="mt-16 flex justify-center">
          <Button 
            variant="noir"
            onClick={() => setScreen('home')} 
            className="w-full max-w-md py-5"
          >
            ENTENDI OS PROTOCOLOS
          </Button>
        </div>

        <footer className="mt-16 text-center pb-10">
          <div className="w-16 h-px bg-white/10 mx-auto mb-6" />
          <p className="text-[9px] text-white/20 uppercase tracking-[0.6em]">
            Caso Oculto • Desenv. MB • MMXXVI
          </p>
        </footer>
      </motion.div>
    </div>
  )
}