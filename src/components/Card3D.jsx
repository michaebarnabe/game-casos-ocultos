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
          height: '400px'
        }}
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.8, ease: 'easeInOut' }}
      >
        {/* Front Side (The Hidden Clue) */}
        <div 
          className="absolute inset-0 rounded-sm overflow-hidden"
          style={{ 
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          <div className="w-full h-full flex flex-col items-center justify-center relative bg-noir-black border-2 border-noir-gold/30 shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
            {/* Grainy Texture */}
            <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/asfalt-light.png')]" />
            
            {/* Decorative Corners */}
            <div className="absolute top-4 left-4 w-6 h-6 border-t border-l border-noir-gold/40" />
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b border-r border-noir-gold/40" />
            
            <div className="w-32 h-32 rounded-full border border-noir-gold/10 flex items-center justify-center bg-noir-gold/5 relative">
              <div className="absolute inset-0 rounded-full animate-pulse bg-noir-gold/5" />
              <span className="text-5xl opacity-40 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700">🔍</span>
            </div>
            
            <div className="mt-8 text-center px-6">
              <p className="text-[10px] font-black tracking-[0.6em] text-noir-gold uppercase mb-2">Caso Oculto</p>
              <div className="w-12 h-px bg-noir-gold/20 mx-auto mb-4" />
              <p className="text-[8px] text-white/20 uppercase tracking-[0.3em]">Toque para revelar evidência</p>
            </div>

            {/* Serial number look */}
            <div className="absolute bottom-4 left-6">
               <span className="text-[7px] text-white/10 font-mono tracking-tighter">REF_774_B_NOIR</span>
            </div>
          </div>
        </div>
        
        {/* Back Side (The Revealed Clue) */}
        <div 
          className="absolute inset-0 rounded-sm overflow-hidden"
          style={{ 
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div 
            className="w-full h-full p-8 flex flex-col relative bg-noir-black border-2 border-noir-gold shadow-[0_30px_60px_rgba(0,0,0,1)]"
            style={{
              backgroundImage: 'radial-gradient(circle at top right, rgba(184,155,114,0.1) 0%, transparent 70%)'
            }}
          >
             {/* Grainy Texture */}
             <div className="absolute inset-0 opacity-[0.05] mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/asfalt-light.png')]" />
             
             {/* Internal border for "document" feel */}
             <div className="absolute inset-2 border border-noir-gold/10 pointer-events-none" />
             
             <div className="relative z-10 h-full flex flex-col">
                {children}
             </div>

             {/* Stamp Look (Decorative) */}
             <div className="absolute bottom-6 right-6 w-12 h-12 border border-noir-gold/20 rounded-full flex items-center justify-center opacity-20 rotate-12">
                <span className="text-[8px] font-black text-noir-gold text-center leading-none">Visto<br/>MB</span>
             </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}