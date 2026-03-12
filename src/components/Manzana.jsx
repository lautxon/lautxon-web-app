// src/components/Manzana.jsx
'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function Manzana({ work }) {
  const [isRevealed, setIsRevealed] = useState(false)
  
  // Estilos según el estado
  const stateStyles = {
    sala: {
      container: 'bg-white border-stone-300 shadow-lg opacity-100',
      title: 'text-stone-900 font-bold',
      badge: 'bg-stone-800 text-white',
      blur: 'blur-none',
      label: '🟦 La Sala'
    },
    taller: {
      container: 'bg-stone-50 border-stone-200 shadow-md opacity-80',
      title: 'text-stone-700 font-medium',
      badge: 'bg-amber-600 text-white',
      blur: 'blur-none',
      label: '🟠 El Taller'
    },
    umbral: {
      container: 'bg-stone-100 border-stone-100 shadow-sm opacity-50',
      title: 'text-stone-500 font-light',
      badge: 'bg-stone-400 text-white',
      blur: 'blur-[1px]',
      label: '🌫️ El Umbral'
    }
  }
  
  // Obtener el estilo según el estado
  const stateKey = work.states?.name || 'umbral'
  const style = stateStyles[stateKey] || stateStyles.umbral
  
  return (
    <Link 
      href={`/obra/${work.slug}`}
      className="block no-underline"
    >
      <div
        className={`
          relative p-6 rounded-xl border transition-all duration-500
          hover:shadow-xl hover:scale-[1.02] cursor-pointer
          ${style.container}
          ${style.blur}
        `}
        onMouseEnter={() => setIsRevealed(true)}
        onMouseLeave={() => setIsRevealed(false)}
      >
        {/* Badge de Estado */}
        <div className={`
          inline-block px-3 py-1 rounded-full text-xs font-medium mb-3
          ${style.badge}
        `}>
          {style.label}
        </div>
        
        {/* Título de la Obra */}
        <h2 className={`
          text-xl mb-2 transition-all duration-300
          ${style.title}
        `}>
          {work.title}
        </h2>
        
        {/* Tipo de Obra */}
        <p className="text-sm text-stone-500 mb-4">
          {work.work_type === 'song' && '🎵 Canción'}
          {work.work_type === 'poem' && '📜 Poema'}
          {work.work_type === 'sketch' && '✏️ Boceto'}
          {work.work_type === 'sound' && '🔊 Sonido'}
          {work.work_type === 'hybrid' && '🌀 Híbrido'}
        </p>
        
        {/* Capa Revelada (al hacer hover) */}
        <div className={`
          overflow-hidden transition-all duration-500
          ${isRevealed ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}
        `}>
          <div className="pt-4 border-t border-stone-200">
            {/* Metadata Poética */}
            {work.poetic_metadata && (
              <div className="space-y-2 text-xs text-stone-600">
                {work.poetic_metadata.weather && (
                  <p>🌤️ {work.poetic_metadata.weather}</p>
                )}
                {work.poetic_metadata.emotional_state && (
                  <p>💭 {work.poetic_metadata.emotional_state}</p>
                )}
                {work.poetic_metadata.location && (
                  <p>📍 {work.poetic_metadata.location}</p>
                )}
              </div>
            )}
            
            {/* Intensidad de Visibilidad */}
            <div className="mt-3">
              <div className="flex justify-between text-xs text-stone-400 mb-1">
                <span>Presencia</span>
                <span>{work.visibility_intensity}%</span>
              </div>
              <div className="h-1 bg-stone-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-stone-400 transition-all duration-500"
                  style={{ width: `${work.visibility_intensity}%` }}
                />
              </div>
            </div>
          </div>
        </div>
        
        {/* Indicador de Profundidad */}
        <div className={`
          absolute bottom-4 right-4 text-stone-400 text-xs
          transition-opacity duration-300
          ${isRevealed ? 'opacity-100' : 'opacity-0'}
        `}>
          → Profundizar
        </div>
      </div>
    </Link>
  )
}