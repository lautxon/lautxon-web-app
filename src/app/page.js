// src/app/page.js
import { supabase } from '@/lib/supabase'
import Manzana from '@/components/Manzana'

async function getWorks() {
  const { data, error } = await supabase
    .from('works')
    .select(`
      *,
      states (name, display_name),
      poetic_metadata (weather, emotional_state, location)
    `)
    .order('created_at', { ascending: false })
  
  if (error) {
    console.error('Error fetching works:', error)
    return []
  }
  
  return data || []
}

export default async function Home() {
  const works = await getWorks()
  
  return (
    <main className="min-h-screen p-8 bg-stone-50">
      {/* Header */}
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-bold mb-3 text-stone-800">
          🍎 El Árbol de Lautxon
        </h1>
        <p className="text-stone-500 text-lg">
          Obras en tres estados: Sala, Taller, Umbral
        </p>
      </header>
      
      {/* Grid de Manzanas */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
        {works.length === 0 ? (
          <p className="col-span-full text-center text-stone-500">
            No hay obras todavía...
          </p>
        ) : (
          works.map((work) => (
            <Manzana key={work.id} work={work} />
          ))
        )}
      </div>
      
      {/* Footer */}
      <footer className="mt-16 text-center text-stone-400 text-sm">
        <p>Construido como instrumento, no como escaparate.</p>
      </footer>
    </main>
  )
}