// src/app/obra/[slug]/page.js
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { notFound } from 'next/navigation'

// ───────────────────────────────────────────────────────────────
// ESTILOS POR ESTADO (Fuera del componente: scope correcto)
// ───────────────────────────────────────────────────────────────
const STATE_STYLES = {
  sala: {
    border: 'border-stone-800',
    bg: 'bg-white',
    badge: 'bg-stone-800 text-white',
    label: '🟦 La Sala',
    icon: '🎵'
  },
  taller: {
    border: 'border-amber-600',
    bg: 'bg-stone-50',
    badge: 'bg-amber-600 text-white',
    label: '🟠 El Taller',
    icon: '✏️'
  },
  umbral: {
    border: 'border-stone-400',
    bg: 'bg-stone-100',
    badge: 'bg-stone-400 text-white',
    label: '🌫️ El Umbral',
    icon: '🌱'
  }
}

// ───────────────────────────────────────────────────────────────
// FUNCIÓN PARA OBTENER LA OBRA (Corregida)
// ───────────────────────────────────────────────────────────────
async function getWorkBySlug(slug) {
  if (!slug) {
    console.error('❌ [getWorkBySlug] Slug es null o undefined')
    return null
  }
  
  console.log('🔍 [getWorkBySlug] Buscando slug:', slug)
  
  // Usamos maybeSingle() para no fallar si no hay resultados
  const {  work, error } = await supabase
    .from('works')
    .select(`
      *,
      states (name, display_name, description, visual_class),
      poetic_metadata (
        weather,
        location,
        time_of_day,
        emotional_state,
        intention_note,
        influences,
        inspirations
      )
    `)
    .eq('slug', slug)
    .maybeSingle() // ← CAMBIO CLAVE: no lanza error si no hay rows
  
  if (error) {
    console.error('❌ [getWorkBySlug] Error de Supabase:', error)
    return null
  }
  
  if (!work) {
    console.warn('⚠️ [getWorkBySlug] No se encontró obra para slug:', slug)
    return null
  }
  
  // Obtener versiones y traces (consultas independientes)
  const {  versions } = await supabase
    .from('versions')
    .select('*')
    .eq('work_id', work.id)
    .order('version_number', { ascending: true })
  
  const {  traces } = await supabase
    .from('traces')
    .select(`
      *,
      profiles (display_name, avatar_url)
    `)
    .eq('work_id', work.id)
    .eq('is_public', true)
    .order('created_at', { ascending: false })
  
  console.log('✅ [getWorkBySlug] Obra encontrada:', work.title)
  
  return {
    ...work,
    versions: versions || [],
    traces: traces || []
  }
}

// ───────────────────────────────────────────────────────────────
// COMPONENTE PRINCIPAL
// ───────────────────────────────────────────────────────────────
export default async function ObraDetalle(props) {
  // Manejo correcto de params en Next.js 15+
  const params = await props.params
  const { slug } = params
  
  console.log('🔍 [ObraDetalle] Params recibidos:', params)
  console.log('🔍 [ObraDetalle] Slug extraído:', slug)
  
  // Validación temprana
  if (!slug) {
    console.error('❌ [ObraDetalle] Slug no válido')
    return (
      <main className="min-h-screen p-8 bg-stone-50">
        <div className="max-w-4xl mx-auto">
          <Link href="/" className="text-stone-500 hover:text-stone-800">
            ← Volver al Árbol
          </Link>
          <h1 className="text-2xl text-red-600 mt-8">Error: Slug no válido</h1>
          <p className="text-stone-500 mt-2">No se pudo identificar la obra.</p>
        </div>
      </main>
    )
  }
  
  const work = await getWorkBySlug(slug)
  
  if (!work) {
    console.error('❌ [ObraDetalle] Obra no encontrada para slug:', slug)
    notFound() // Muestra la página 404 de Next.js
  }
  
  // Obtener estilos según el estado
  const stateKey = work.states?.name || 'umbral'
  const style = STATE_STYLES[stateKey] || STATE_STYLES.umbral
  
  return (
    <main className="min-h-screen bg-stone-50">
      {/* Header con navegación */}
      <header className="border-b border-stone-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <Link 
            href="/"
            className="text-stone-500 hover:text-stone-800 transition-colors"
          >
            ← Volver al Árbol
          </Link>
        </div>
      </header>
      
      {/* Contenido Principal */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        
        {/* Título y Estado */}
        <div className="mb-8">
          <div className={`
            inline-block px-4 py-2 rounded-full text-sm font-medium mb-4
            ${style.badge}
          `}>
            {style.label}
          </div>
          
          <h1 className="text-4xl font-bold text-stone-900 mb-2">
            {work.title}
          </h1>
          
          <p className="text-stone-500 text-lg">
            {work.work_type === 'song' && '🎵 Canción'}
            {work.work_type === 'poem' && '📜 Poema'}
            {work.work_type === 'sketch' && '✏️ Boceto'}
            {work.work_type === 'sound' && '🔊 Sonido'}
            {work.work_type === 'hybrid' && '🌀 Híbrido'}
          </p>
        </div>
        
        {/* Contenido Principal de la Obra */}
        <section className={`
          p-8 rounded-xl border mb-12 shadow-lg
          ${style.border} ${style.bg}
        `}>
          {work.audio_url && (
            <div className="mb-6">
              <audio controls className="w-full" src={work.audio_url}>
                Tu navegador no soporta el elemento de audio.
              </audio>
            </div>
          )}
          
          {work.text_content && (
            <div className="prose prose-stone max-w-none">
              <p className="text-lg text-stone-700 whitespace-pre-wrap">
                {work.text_content}
              </p>
            </div>
          )}
          
          {work.cover_image_url && (
            <div className="mt-6">
              <img 
                src={work.cover_image_url} 
                alt={work.title}
                className="rounded-lg w-full max-h-96 object-cover"
              />
            </div>
          )}
        </section>
        
        {/* Metadata Poética */}
        {work.poetic_metadata && work.poetic_metadata.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-stone-800 mb-6">
              🌿 La Huella del Momento
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {work.poetic_metadata[0].weather && (
                <div className="p-4 bg-white rounded-lg border border-stone-200">
                  <p className="text-sm text-stone-500 mb-1">🌤️ Clima</p>
                  <p className="text-stone-800">{work.poetic_metadata[0].weather}</p>
                </div>
              )}
              {work.poetic_metadata[0].location && (
                <div className="p-4 bg-white rounded-lg border border-stone-200">
                  <p className="text-sm text-stone-500 mb-1">📍 Lugar</p>
                  <p className="text-stone-800">{work.poetic_metadata[0].location}</p>
                </div>
              )}
              {work.poetic_metadata[0].emotional_state && (
                <div className="p-4 bg-white rounded-lg border border-stone-200">
                  <p className="text-sm text-stone-500 mb-1">💭 Estado Emocional</p>
                  <p className="text-stone-800">{work.poetic_metadata[0].emotional_state}</p>
                </div>
              )}
            </div>
          </section>
        )}
        
        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-stone-200 text-center text-stone-400 text-sm">
          <p>Esta obra es parte del Árbol de Lautxon.</p>
          <p className="mt-1">Creada el {new Date(work.created_at).toLocaleDateString('es-AR')}</p>
        </footer>
      </div>
    </main>
  )
}