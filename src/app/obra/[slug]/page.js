// src/app/obra/[slug]/page.js
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { notFound } from 'next/navigation'

async function getWorkBySlug(slug) {
  const { data: work, error: workError } = await supabase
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
    .single()
  
  if (workError || !work) {
    console.error('Error o obra no encontrada:', workError)
    return null
  }
  
  const { data: versions } = await supabase
    .from('versions')
    .select('*')
    .eq('work_id', work.id)
    .order('version_number', { ascending: true })
  
  const { data: traces } = await supabase
    .from('traces')
    .select(`
      *,
      profiles (display_name, avatar_url)
    `)
    .eq('work_id', work.id)
    .eq('is_public', true)
    .order('created_at', { ascending: false })
  
  return {
    ...work,
    versions: versions || [],
    traces: traces || []
  }
}

export default async function ObraDetalle({ params }) {
  // CORRECCIÓN: params es asíncrono en Next.js 15+
  const { slug } = await params
  
  console.log('🔍 Buscando slug:', slug) // Debug en consola
  
  const work = await getWorkBySlug(slug)
  
  if (!work) {
    console.error('❌ Obra no encontrada para slug:', slug)
    notFound()
  }
  
  // ... (el resto del JSX queda igual que antes)
  
  const stateKey = work.states?.name || 'umbral'
  const style = stateStyles[stateKey] || stateStyles.umbral
  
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
          {/* Audio (si existe) */}
          {work.audio_url && (
            <div className="mb-6">
              <audio 
                controls 
                className="w-full"
                src={work.audio_url}
              >
                Tu navegador no soporta el elemento de audio.
              </audio>
            </div>
          )}
          
          {/* Texto (si existe) */}
          {work.text_content && (
            <div className="prose prose-stone max-w-none">
              <p className="text-lg text-stone-700 whitespace-pre-wrap">
                {work.text_content}
              </p>
            </div>
          )}
          
          {/* Imagen de portada (si existe) */}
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
        
        {/* Metadata Poética (La Huella del Momento) */}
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
              
              {work.poetic_metadata[0].time_of_day && (
                <div className="p-4 bg-white rounded-lg border border-stone-200">
                  <p className="text-sm text-stone-500 mb-1">🕐 Momento del Día</p>
                  <p className="text-stone-800">
                    {new Date(`2000-01-01T${work.poetic_metadata[0].time_of_day}`).toLocaleTimeString('es-AR', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              )}
            </div>
            
            {/* Intención y Referencias */}
            {(work.poetic_metadata[0].intention_note || work.poetic_metadata[0].inspirations) && (
              <div className="mt-4 p-6 bg-stone-100 rounded-lg border border-stone-200">
                {work.poetic_metadata[0].intention_note && (
                  <div className="mb-4">
                    <p className="text-sm text-stone-500 mb-2">🎯 Intención</p>
                    <p className="text-stone-700 italic">
                      "{work.poetic_metadata[0].intention_note}"
                    </p>
                  </div>
                )}
                
                {work.poetic_metadata[0].inspirations && (
                  <div>
                    <p className="text-sm text-stone-500 mb-2">💡 Inspiración</p>
                    <p className="text-stone-700">
                      {work.poetic_metadata[0].inspirations}
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
        
        {/* Versiones (Los Anillos del Árbol) */}
        {work.versions && work.versions.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-stone-800 mb-6">
              🪵 Los Anillos del Árbol
            </h2>
            
            <div className="space-y-4">
              {work.versions.map((version) => (
                <div 
                  key={version.id}
                  className="p-4 bg-white rounded-lg border border-stone-200"
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-stone-800">
                      Versión {version.version_number}
                    </span>
                    <span className="text-xs text-stone-500">
                      {new Date(version.created_at).toLocaleDateString('es-AR')}
                    </span>
                  </div>
                  
                  {version.change_note && (
                    <p className="text-sm text-stone-600 mb-2">
                      {version.change_note}
                    </p>
                  )}
                  
                  {version.audio_url && (
                    <audio 
                      controls 
                      className="w-full mt-2"
                      src={version.audio_url}
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
        
        {/* Huellas de la Audiencia (Las Brisas en la Piel) */}
        {work.traces && work.traces.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-stone-800 mb-6">
              🌬️ Las Brisas en la Piel
            </h2>
            
            <div className="space-y-4">
              {work.traces.map((trace) => (
                <div 
                  key={trace.id}
                  className="p-4 bg-white rounded-lg border border-stone-200"
                >
                  <div className="flex items-center gap-3 mb-2">
                    {trace.profiles?.avatar_url ? (
                      <img 
                        src={trace.profiles.avatar_url} 
                        alt={trace.profiles.display_name}
                        className="w-8 h-8 rounded-full"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-stone-200 flex items-center justify-center">
                        <span className="text-stone-500 text-xs">👤</span>
                      </div>
                    )}
                    <span className="text-sm text-stone-600">
                      {trace.profiles?.display_name || 'Visitante'}
                    </span>
                    <span className="text-xs text-stone-400">
                      {new Date(trace.created_at).toLocaleDateString('es-AR')}
                    </span>
                  </div>
                  
                  {trace.text_content && (
                    <p className="text-stone-700">{trace.text_content}</p>
                  )}
                  
                  {trace.color_value && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-xs text-stone-500">Color:</span>
                      <div 
                        className="w-6 h-6 rounded border border-stone-300"
                        style={{ backgroundColor: trace.color_value }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
        
        {/* Footer de la Página */}
        <footer className="mt-16 pt-8 border-t border-stone-200 text-center text-stone-400 text-sm">
          <p>Esta obra es parte del Árbol de Lautxon.</p>
          <p className="mt-1">Creada el {new Date(work.created_at).toLocaleDateString('es-AR')}</p>
        </footer>
      </div>
    </main>
  )
}