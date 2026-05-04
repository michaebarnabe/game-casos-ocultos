import { useState, useEffect } from 'react'
import { sfx } from '../utils/soundEngine'

/**
 * Floating sound toggle button — fits inside the game headers.
 * First click also starts the ambient music (browser autoplay policy).
 */
export default function SoundControl({ className = '' }) {
  const [enabled, setEnabled] = useState(sfx.isEnabled)

  // Start ambient on first user interaction with this button
  const handleToggle = () => {
    sfx.click()
    const isNowEnabled = sfx.toggle()
    setEnabled(isNowEnabled)
    if (isNowEnabled) sfx.startAmbient()
  }

  return (
    <button
      onClick={handleToggle}
      title={enabled ? 'Silenciar' : 'Ativar Som'}
      className={`w-7 h-7 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/15 border border-white/10 transition-all ${className}`}
      style={{ fontSize: '14px' }}
    >
      {enabled ? '🔊' : '🔇'}
    </button>
  )
}
