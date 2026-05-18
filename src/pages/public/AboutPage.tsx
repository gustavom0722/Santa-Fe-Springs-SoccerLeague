import { MapPin, Phone, Target, ScrollText } from 'lucide-react';

import PublicFooter from '../../components/PublicFooter';

export default function AboutPage() {
  return (
    <div className="bg-alabaster-grey min-h-screen flex flex-col font-outfit text-ink-black transition-colors duration-500">
      <div className="flex-1 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="font-bebas text-6xl md:text-9xl mb-2 tracking-tighter leading-none text-ink-black">
              SOBRE LA <span className="text-prussian-blue">LIGA</span>
            </h1>
            <p className="text-ink-black/40 font-black uppercase tracking-[0.4em] text-xs md:text-sm">
              Nuestra esencia y compromiso
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Main Content */}
            <div className="lg:col-span-8 space-y-12">
              {/* Mission Section */}
              <section className="bg-white border border-prussian-blue/5 rounded-[2.5rem] p-10 md:p-16 shadow-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-prussian-blue/5 rounded-full blur-[100px] -mr-32 -mt-32 transition-all group-hover:bg-prussian-blue/10 duration-700 pointer-events-none" />
                <h2 className="font-bebas text-4xl mb-8 tracking-wide flex items-center gap-4 text-ink-black">
                  <Target className="w-8 h-8 text-prussian-blue" />
                  Nuestra Misión
                </h2>
                <p className="text-ink-black/60 leading-relaxed font-medium text-lg md:text-xl italic">
                  "Promover el fútbol en nuestra comunidad a través de la competencia justa, la disciplina y la unión entre jugadores y equipos. Queremos que cada jornada sea una experiencia positiva para jugadores y aficionados."
                </p>
              </section>

              {/* Rules Section */}
              <section className="bg-prussian-blue rounded-[2.5rem] p-10 md:p-16 text-white relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                   <ScrollText className="w-64 h-64" />
                </div>
                <h2 className="font-bebas text-4xl mb-10 tracking-widest uppercase relative z-10">
                  Reglamento Interno
                </h2>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                  {[
                    'Respetar a árbitros, jugadores y organizadores.',
                    'Seguir las reglas oficiales de fútbol con adaptaciones de la liga.',
                    'Cada equipo es responsable de la puntualidad y disciplina.',
                    'Asistir a las reuniones obligatorias.'
                  ].map((rule, i) => (
                    <li key={i} className="flex gap-6 items-start">
                      <span className="w-10 h-10 border border-white/20 text-white rounded-xl flex items-center justify-center shrink-0 font-bebas text-xl bg-white/5">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="font-outfit font-black text-sm md:text-base leading-snug uppercase tracking-tight text-white/80">
                        {rule}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-4 space-y-8">
               <div className="bg-white p-10 border border-prussian-blue/5 rounded-[2.5rem] shadow-xl">
                  <h3 className="font-black uppercase tracking-widest text-[10px] text-ink-black/30 mb-8 border-b border-prussian-blue/5 pb-4 flex items-center gap-2">
                    <MapPin className="w-3 h-3" /> UBICACIÓN DE PARTIDOS
                  </h3>
                  <div className="space-y-8">
                     <div className="aspect-square bg-prussian-blue/5 rounded-3xl flex items-center justify-center border border-prussian-blue/5 shadow-inner">
                        <MapPin className="w-16 h-16 text-prussian-blue/20" />
                     </div>
                     <div className="space-y-4">
                        <p className="font-bebas text-2xl text-ink-black leading-tight uppercase">
                          Centennial Park — Santa Ana, CA
                        </p>
                        <p className="text-sm font-black text-ink-black/40 uppercase tracking-widest leading-relaxed">
                          Todos los encuentros oficiales se llevan a cabo en las instalaciones de Centennial Park y complejos autorizados.
                        </p>
                     </div>
                  </div>
               </div>

               <div className="bg-prussian-blue/5 p-10 rounded-[2.5rem] text-center border border-prussian-blue/10">
                  <div className="w-12 h-12 bg-prussian-blue text-white rounded-xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-prussian-blue/20">
                    <Phone className="w-6 h-6" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-ink-black/30 mb-2">
                    LÍNEA DIRECTA
                  </p>
                  <p className="font-bebas text-3xl text-prussian-blue">714-253-6112</p>
                  <p className="text-[9px] font-black uppercase tracking-[0.4em] text-ink-black/30 mt-8">
                    EST. 2024 — SOCCER LEAGUE
                  </p>
               </div>
            </div>
          </div>
        </div>
      </div>
      <PublicFooter />
    </div>
  );
}
