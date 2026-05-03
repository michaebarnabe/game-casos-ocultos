import { motion } from 'framer-motion'

export default function Card3D({ children, isFlipped, onFlip, className = '' }) {
  return (
    <div 
      className={`relative w-full cursor-pointer ${className}`}
      style={{ perspective: '2000px' }}
      onClick={onFlip}
    >
      <motion.div
        className="relative w-full"
        style={{ 
          transformStyle: 'preserve-3d',
          height: '360px'
        }}
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.8, ease: 'easeInOut' }}
      >
        <div 
          className="absolute inset-0 rounded-2xl overflow-hidden"
          style={{ 
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          <div className="w-full h-full flex flex-col items-center justify-center relative"
            style={{
              backgroundColor: '#080808',
              border: '4px solid',
              borderImage: 'linear-gradient(to bottom right, #bf9b30, #5d4a1b, #bf9b30) 1',
              boxShadow: '0 30px 60px rgba(0, 0, 0, 0.9)',
            }}
          >
            <div 
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><path d='M50 0 C60 10, 70 20, 50 40 C30 20, 40 10, 50 0 M0 50 C10 60, 20 70, 40 50 C20 30, 10 40, 0 50 M100 50 C90 60, 80 70, 60 50 C80 30, 90 40, 100 50 M50 100 C60 90, 70 80, 50 60 C30 80, 40 90, 50 100' fill='rgba(191, 155, 48, 0.03)'/></svg>")`,
                backgroundSize: '80px 80px'
              }}
            />
            
            <div 
              className="w-32 h-32 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: '#030303',
                boxShadow: 'inset 5px 5px 15px rgba(0, 0, 0, 0.8), inset -3px -3px 10px rgba(255, 255, 255, 0.02), 0 0 30px rgba(0, 0, 0, 0.5)',
                border: '1px solid rgba(191, 155, 48, 0.05)'
              }}
            >
              <span className="text-6xl" style={{ filter: 'drop-shadow(0px 1px 1px rgba(255, 255, 255, 0.05))' }}>🎭</span>
            </div>
            
            <div className="absolute top-4 left-4 text-xl font-bold" style={{ color: '#5d4a1b', fontFamily: 'Poppins' }}>Ω</div>
            <div className="absolute bottom-4 right-4 text-xl font-bold" style={{ color: '#5d4a1b', fontFamily: 'Poppins', transform: 'rotate(180deg)' }}>Ω</div>
            
            <div className="absolute bottom-8 text-center">
              <p className="text-lg font-medium tracking-wider" style={{ color: '#bf9b30', fontFamily: 'Poppins' }}>CASO OCULTO</p>
              <p className="text-xs mt-1" style={{ color: '#5d4a1b', fontFamily: 'Poppins' }}>Toque para revelar</p>
            </div>
          </div>
        </div>
        
        <div 
          className="absolute inset-0 rounded-2xl overflow-hidden"
          style={{ 
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div 
            className="w-full h-full p-6 flex flex-col"
            style={{
              backgroundColor: '#0a0a0a',
              border: '4px solid',
              borderImage: 'linear-gradient(to bottom right, #bf9b30, #5d4a1b, #bf9b30) 1',
              backgroundImage: 'radial-gradient(circle at center, #1a1a1a 0%, #000 100%)',
              boxShadow: '0 30px 60px rgba(0, 0, 0, 0.9)',
            }}
          >
            {children}
          </div>
        </div>
      </motion.div>
    </div>
  )
}