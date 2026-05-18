import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { firebaseService } from '../lib/firebaseService';
import { Team, Match, DivisionId } from '../types';
import { Trophy, Calendar, Zap, ArrowUpRight, ChevronRight, Activity, Users, Star, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DIVISIONS } from '../constants';

import PublicFooter from '../components/PublicFooter';

export default function PublicHome() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [nextMatch, setNextMatch] = useState<Match | null>(null);
  const [selectedDivisionId, setSelectedDivisionId] = useState<DivisionId>(DIVISIONS[0].id);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubTeams = firebaseService.subscribeToCollection('teams', (data) => {
      if (data.length > 0) {
        setTeams(data.sort((a, b) => 
          b.points - a.points || 
          b.goalDifference - a.goalDifference || 
          b.goalsFor - a.goalsFor
        ));
      }
    });

    const unsubMatches = firebaseService.subscribeToCollection('matches', (data) => {
      const upcoming = data
        .filter(m => m.status === 'upcoming')
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      if (upcoming.length > 0) {
        setNextMatch(upcoming[0]);
      }
      setLoading(false);
    });

    return () => {
      unsubTeams();
      unsubMatches();
    };
  }, []);

  const navCards = [
    { name: 'Posiciones', path: '/tabla', icon: Trophy, color: 'text-prussian-blue', bg: 'bg-prussian-blue/5' },
    { name: 'Calendario', path: '/horario', icon: Calendar, color: 'text-dusk-blue', bg: 'bg-dusk-blue/5' },
    { name: 'Goleadores', path: '/goleadores', icon: Star, color: 'text-dusty-denim', bg: 'bg-dusty-denim/5' },
    { name: 'Resultados', path: '/resultados', icon: Activity, color: 'text-prussian-blue', bg: 'bg-prussian-blue/5' },
  ];

  const filteredTeams = teams
    .filter(t => t.divisionId === selectedDivisionId)
    .sort((a, b) => 
      b.points - a.points || 
      b.goalDifference - a.goalDifference || 
      b.goalsFor - a.goalsFor
    );

  const handleNextDivision = () => {
    const currentIndex = DIVISIONS.findIndex(d => d.id === selectedDivisionId);
    const nextIndex = (currentIndex + 1) % DIVISIONS.length;
    setSelectedDivisionId(DIVISIONS[nextIndex].id);
  };

  const handlePrevDivision = () => {
    const currentIndex = DIVISIONS.findIndex(d => d.id === selectedDivisionId);
    const prevIndex = (currentIndex - 1 + DIVISIONS.length) % DIVISIONS.length;
    setSelectedDivisionId(DIVISIONS[prevIndex].id);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-alabaster-grey text-ink-black">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [1, 0.5, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="font-bebas text-4xl tracking-widest text-prussian-blue"
        >
          SOCCER LEAGUE
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-alabaster-grey min-h-screen font-outfit text-ink-black overflow-x-hidden flex flex-col selection:bg-prussian-blue selection:text-white">
      {/* HERO SECTION - IMMERSIVE OVERLAY */}
      <section className="relative h-[85vh] flex items-center justify-center overflow-hidden">
        <video 
          className="absolute inset-0 w-full h-full object-cover scale-105" 
          autoPlay 
          muted 
          loop 
          playsInline 
          preload="auto"
        >
          <source src="https://gustavom0722.github.io/unitedclubssoccerleague/assets/hero.mp4" type="video/mp4" />
        </video>
        
        {/* Cinematic Vignette - Light mode */}
        <div className="absolute inset-0 bg-gradient-to-t from-alabaster-grey via-alabaster-grey/40 to-transparent z-10" />
        <div className="absolute inset-0 bg-alabaster-grey/10 z-10" />
        
        <div className="relative z-20 px-6 max-w-7xl w-full text-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          >
            <motion.h2 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="font-bebas text-lg md:text-xl text-prussian-blue tracking-[0.4em] mb-4 uppercase"
            >
              Soccer League
            </motion.h2>

            <h1 className="font-bebas text-5xl md:text-[6.5rem] md:leading-[0.9] leading-[1] tracking-tighter uppercase mb-6 text-ink-black flex flex-col items-center">
              <div className="overflow-hidden h-fit inline-block">
                <motion.span
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.4, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  className="block"
                >
                  EL FÚTBOL
                </motion.span>
              </div>
              <div className="overflow-hidden h-fit inline-block">
                <motion.span
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.6, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  className="block text-transparent bg-clip-text bg-gradient-to-r from-prussian-blue to-dusty-denim"
                >
                  ES VIDA
                </motion.span>
              </div>
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2, duration: 0.8 }}
              className="space-y-2 mb-10"
            >
              <p className="text-ink-black/60 text-xs md:text-sm font-black uppercase tracking-[0.5em] leading-none">
                EL MARCADOR AL INSTANTE
              </p>
              <div className="h-4 w-px bg-prussian-blue/20 mx-auto" />
              <p className="text-prussian-blue text-xs md:text-sm font-black uppercase tracking-[0.5em] leading-none">
                Santa Ana, California
              </p>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.8 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <Link to="/tabla" className="px-10 h-[56px] bg-prussian-blue text-white font-bold uppercase tracking-tighter text-sm flex items-center justify-center gap-2 hover:bg-ink-black transition-all duration-300 shadow-lg min-w-[200px]">
              Ver Tabla <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link to="/horario" className="px-10 h-[56px] bg-transparent border-2 border-prussian-blue text-prussian-blue font-bold uppercase tracking-tighter text-sm flex items-center justify-center gap-2 hover:bg-prussian-blue hover:text-white transition-all duration-300 min-w-[200px]">
              Próximos Encuentros
            </Link>
          </motion.div>
        </div>
      </section>

      {/* QUICK NAV BENTO GRID */}
      <section className="relative z-30 md:mt-24 mt-12 px-6 max-w-7xl mx-auto w-full mb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {navCards.map((card, i) => (
            <motion.div
              key={card.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
            >
              <Link to={card.path} className="group relative block p-8 bg-white border border-prussian-blue/5 hover:border-prussian-blue/20 transition-all duration-500 overflow-hidden rounded-2xl h-full shadow-md">
                <div className={`absolute top-0 right-0 w-32 h-32 ${card.bg} rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000`} />
                <card.icon className={`w-8 h-8 ${card.color} mb-6`} />
                <h3 className="font-bebas text-3xl mb-2 tracking-wide group-hover:text-prussian-blue transition-colors text-ink-black">{card.name}</h3>
                <p className="text-ink-black/40 text-sm font-medium uppercase tracking-widest">Explorar sección</p>
                <ChevronRight className="absolute bottom-8 right-8 w-5 h-5 text-ink-black/20 group-hover:text-prussian-blue transition-all transform group-hover:translate-x-1" />
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* MAIN CONTENT GRID */}
      <section className="px-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 mb-20">
        
        {/* LEAGUE STANDINGS PREVIEW - 8 COLUMNS */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="font-bebas text-4xl tracking-wide flex items-center gap-3 text-ink-black">
              <span className="w-2 h-8 bg-prussian-blue" /> TOP 8 POSICIONES
            </h2>
            
            <div className="flex items-center gap-2 bg-white p-1 rounded-full border border-prussian-blue/10 shadow-sm self-start">
              <button 
                onClick={handlePrevDivision}
                className="p-2 hover:bg-prussian-blue/5 rounded-full transition-colors"
                aria-label="Anterior división"
              >
                <ChevronLeft className="w-4 h-4 text-prussian-blue" />
              </button>
              <div className="px-4 font-bebas text-sm tracking-widest text-prussian-blue min-w-[140px] text-center">
                {DIVISIONS.find(d => d.id === selectedDivisionId)?.name}
              </div>
              <button 
                onClick={handleNextDivision}
                className="p-2 hover:bg-prussian-blue/5 rounded-full transition-colors"
                aria-label="Siguiente división"
              >
                <ChevronRight className="w-4 h-4 text-prussian-blue" />
              </button>
            </div>

            <Link to="/tabla" className="text-xs font-black uppercase tracking-widest text-prussian-blue hover:text-ink-black transition-colors hidden md:block">Ver Tabla Completa <span className="ml-1 text-sm">→</span></Link>
          </div>

          <div className="bg-white border border-prussian-blue/5 rounded-3xl overflow-hidden shadow-xl relative group min-h-[400px]">
            <div className="absolute inset-0 bg-gradient-to-br from-prussian-blue/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-prussian-blue/5">
                  <tr>
                    <th className="py-6 px-8 font-bebas text-sm tracking-widest text-ink-black/40">POS</th>
                    <th className="py-6 px-4 font-bebas text-sm tracking-widest text-ink-black/40">EQUIPO</th>
                    <th className="py-6 px-4 font-bebas text-sm tracking-widest text-ink-black/40 text-center">PJ</th>
                    <th className="py-6 px-4 font-bebas text-sm tracking-widest text-ink-black/40 text-center">+/-</th>
                    <th className="py-6 px-8 font-bebas text-sm tracking-widest text-prussian-blue text-right">PTS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-prussian-blue/5">
                  <AnimatePresence mode="wait">
                    {filteredTeams.length > 0 ? (
                      filteredTeams.slice(0, 8).map((team, i) => (
                        <motion.tr 
                          key={`${selectedDivisionId}-${team.id}`}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ delay: i * 0.05 }}
                          className="hover:bg-prussian-blue/5 transition-colors group/row"
                        >
                          <td className="py-6 px-8 font-bebas text-2xl text-ink-black/20 group-hover/row:text-prussian-blue transition-colors">{i + 1}</td>
                          <td className="py-6 px-4">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-prussian-blue/5 rounded-full flex items-center justify-center font-bebas text-xl text-prussian-blue group-hover/row:bg-prussian-blue group-hover/row:text-white transition-all">
                                {team.name.charAt(0)}
                              </div>
                              <span className="font-outfit font-black uppercase text-lg tracking-tighter group-hover/row:text-ink-black transition-colors">{team.name}</span>
                            </div>
                          </td>
                          <td className="py-6 px-4 font-bebas text-xl text-center text-ink-black/60">{team.played}</td>
                          <td className={`py-6 px-4 font-bebas text-xl text-center ${team.goalDifference >= 0 ? 'text-dusk-blue' : 'text-red-500'}`}>
                            {team.goalDifference > 0 ? `+${team.goalDifference}` : team.goalDifference}
                          </td>
                          <td className="py-6 px-8 font-bebas text-3xl text-right group-hover/row:scale-110 transition-transform origin-right text-prussian-blue">{team.points}</td>
                        </motion.tr>
                      ))
                    ) : (
                      <motion.tr
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <td colSpan={5} className="py-32 text-center text-ink-black/20 font-bebas text-2xl tracking-widest">
                          No hay equipos registrados
                        </td>
                      </motion.tr>
                    )}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
          <Link to="/tabla" className="text-xs font-black uppercase tracking-widest text-prussian-blue hover:text-ink-black transition-colors md:hidden text-center mt-2">Ver Tabla Completa <span className="ml-1 text-sm">→</span></Link>
        </div>

        {/* SIDE COLUMN - 4 COLUMNS */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          
          {/* NEXT MATCH CARD */}
          <div className="flex flex-col gap-6">
            <h2 className="font-bebas text-4xl tracking-wide flex items-center gap-3 text-ink-black">
              <span className="w-2 h-8 bg-dusk-blue" /> PRÓXIMO DUELO
            </h2>
            <div className="bg-white border border-prussian-blue/5 rounded-3xl p-8 relative overflow-hidden group shadow-xl">
              {/* Animated pulses */}
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-prussian-blue/5 rounded-full blur-3xl animate-pulse" />
              
              {nextMatch ? (
                <>
                  <div className="flex items-center justify-between mb-8 opacity-60 text-xs font-black uppercase tracking-[0.2em] text-ink-black">
                    <span className="flex items-center gap-2"><Calendar className="w-3 h-3" /> {new Date(nextMatch.date).toLocaleDateString()}</span>
                    <span>{nextMatch.location}</span>
                  </div>
                  
                  <div className="flex flex-col items-center gap-6 mb-10">
                    <div className="text-center w-full">
                      <div className="font-bebas text-3xl mb-1 truncate text-ink-black">{teams.find(t => t.id === nextMatch.homeTeamId)?.name || 'Home'}</div>
                      <div className="text-[10px] font-black tracking-widest text-ink-black/30 uppercase">Local</div>
                    </div>
                    
                    <div className="flex items-center gap-6 w-full">
                      <div className="h-[1px] flex-1 bg-prussian-blue/10" />
                      <div className="font-bebas text-4xl text-prussian-blue px-4 py-2 bg-prussian-blue/5 rounded-xl">VS</div>
                      <div className="h-[1px] flex-1 bg-prussian-blue/10" />
                    </div>
                    
                    <div className="text-center w-full">
                      <div className="font-bebas text-3xl mb-1 truncate text-ink-black">{teams.find(t => t.id === nextMatch.awayTeamId)?.name || 'Away'}</div>
                      <div className="text-[10px] font-black tracking-widest text-ink-black/30 uppercase">Visitante</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-center gap-4 py-4 px-6 bg-prussian-blue/5 rounded-2xl border border-prussian-blue/5 mb-8 text-ink-black">
                    <Zap className="w-4 h-4 text-prussian-blue animate-pulse" />
                    <span className="font-bebas text-2xl tracking-widest">{new Date(nextMatch.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  <Link to="/horario" className="block w-full py-4 bg-prussian-blue text-white text-center font-black uppercase tracking-tighter text-sm hover:bg-ink-black transition-all shadow-lg">
                    Ver Todos los Horarios
                  </Link>
                </>
              ) : (
                <div className="py-20 text-center text-ink-black/20 font-bebas text-2xl tracking-widest">
                  NO HAY PARTIDOS <br /> PROGRAMADOS
                </div>
              )}
            </div>
          </div>

          {/* LEAGUE STATS CARD */}
          <div className="bg-white border border-prussian-blue/5 rounded-3xl p-8 relative overflow-hidden group shadow-lg">
            <div className="relative z-10">
              <h3 className="font-bebas text-2xl mb-6 tracking-wide text-ink-black/60">ESTADÍSTICAS LIGA</h3>
              <div className="space-y-6">
                <div className="flex items-end justify-between border-b border-prussian-blue/5 pb-4">
                  <span className="text-xs font-black uppercase tracking-widest text-ink-black/40">Total Equipos</span>
                  <span className="font-bebas text-4xl text-ink-black">{teams.length}</span>
                </div>
                <div className="flex items-end justify-between border-b border-prussian-blue/5 pb-4">
                  <span className="text-xs font-black uppercase tracking-widest text-ink-black/40">Goles Totales</span>
                  <span className="font-bebas text-4xl text-dusk-blue">{teams.reduce((acc, t) => acc + (t.goalsFor || 0), 0)}</span>
                </div>
                <div className="flex items-end justify-between">
                  <span className="text-xs font-black uppercase tracking-widest text-ink-black/40">Promedio x Partido</span>
                  <span className="font-bebas text-4xl text-prussian-blue">3.4</span>
                </div>
              </div>
            </div>
            <div className="absolute bottom-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
              <Activity className="w-24 h-24 text-ink-black" />
            </div>
          </div>

        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="px-6 py-24 bg-gradient-to-b from-alabaster-grey to-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-prussian-blue/10 to-transparent" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="font-bebas text-5xl md:text-8xl tracking-tighter mb-8 bg-clip-text text-transparent bg-gradient-to-b from-ink-black to-ink-black/40">
            ¿LISTO PARA <br /> EL SIGUIENTE NIVEL?
          </h2>
          <p className="text-ink-black/40 uppercase tracking-[0.4em] font-black text-xs md:text-sm mb-12">
            Consulta estadísticas detalladas y sigue cada jugada
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link to="/cedula" className="group text-ink-black flex items-center gap-3 font-black uppercase tracking-widest text-xs">
              <span className="w-10 h-10 rounded-full border border-prussian-blue/20 flex items-center justify-center group-hover:bg-prussian-blue group-hover:text-white transition-all shadow-md">
                <ChevronRight className="w-5 h-5" />
              </span>
              Ver Cédula Digital
            </Link>
            <Link to="/sobre-la-liga" className="group text-ink-black flex items-center gap-3 font-black uppercase tracking-widest text-xs">
              <span className="w-10 h-10 rounded-full border border-prussian-blue/20 flex items-center justify-center group-hover:bg-prussian-blue group-hover:text-white transition-all shadow-md">
                <ChevronRight className="w-5 h-5" />
              </span>
              Sobre la liga
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

