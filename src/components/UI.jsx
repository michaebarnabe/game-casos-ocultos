import { motion } from 'framer-motion'

export function Button({ 
  children, 
  variant = 'primary', 
  onClick, 
  disabled,
  className = '',
  ...props 
}) {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    noir: 'bg-noir-gold text-noir-black font-bold uppercase tracking-widest text-sm hover:bg-white transition-all',
    ghost: 'border border-white/20 text-white/80 text-xs uppercase tracking-widest hover:bg-white/5 transition-colors'
  }
  const baseClasses = variants[variant] || variants.primary
  
  return (
    <motion.button
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`${baseClasses} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  )
}

export function Card({ children, variant = 'default', className = '', onClick }) {
  const variants = {
    default: 'card',
    gold: 'card-gold',
    glass: 'bg-glass-bg backdrop-blur-xl border border-glass-border shadow-2xl'
  }
  const classes = variants[variant] || variants.default
  
  return (
    <div 
      className={`${classes} ${className} ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

export function Badge({ children, variant = 'red' }) {
  const colors = {
    red: 'bg-accent-red text-white',
    gold: 'bg-accent-gold text-bg-primary',
    gray: 'bg-bg-tertiary text-text-secondary'
  }
  
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold ${colors[variant]}`}>
      {children}
    </span>
  )
}

export function ProgressBar({ current, max, variant = 'gold' }) {
  const percent = Math.min(100, (current / max) * 100)
  
  return (
    <div className="w-full h-3 bg-bg-tertiary rounded-full overflow-hidden">
      <motion.div 
        className={`h-full ${
          variant === 'red' ? 'bg-accent-red' : 'bg-accent-gold'
        }`}
        initial={{ width: 0 }}
        animate={{ width: `${percent}%` }}
        transition={{ duration: 0.5 }}
      />
    </div>
  )
}