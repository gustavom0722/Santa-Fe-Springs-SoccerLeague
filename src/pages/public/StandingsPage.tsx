import { useState, useEffect } from 'react';
import { firebaseService } from '../../lib/firebaseService';
import { Team, DivisionId } from '../../types';
import PublicFooter from '../../components/PublicFooter';
import { motion } from 'motion/react';
import { SeasonStats } from '../../components/SeasonStats';
import { StandingsTable } from '../../components/StandingsTable';
import { DivisionSelector } from '../../components/DivisionSelector';
import { DIVISIONS } from '../../constants';

export default function StandingsPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDivisionId, setSelectedDivisionId] = useState<DivisionId>(DIVISIONS[0].id);

  useEffect(() => {
    const unsubTeams = firebaseService.subscribeToCollection('teams', (data) => {
      setTeams(data);
      setLoading(false);
    });
    return () => unsubTeams();
  }, []);

  const filteredTeams = teams
    .filter(t => t.divisionId === selectedDivisionId)
    .sort((a, b) => 
      b.points - a.points || 
      b.goalDifference - a.goalDifference || 
      b.goalsFor - a.goalsFor ||
      (a.order || 0) - (b.order || 0)
    );

  const selectedDivision = DIVISIONS.find(d => d.id === selectedDivisionId);

  if (loading) return (
    <div className="min-h-screen bg-alabaster-grey flex items-center justify-center">
       <div className="font-bebas text-4xl text-prussian-blue animate-pulse tracking-widest text-center">CARGANDO TABLA...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-alabaster-grey text-ink-black font-outfit selection:bg-prussian-blue selection:text-white flex flex-col transition-colors duration-500">
      {/* Immersive Header */}
      <div className="relative pt-20 pb-12 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-prussian-blue/5 via-transparent to-transparent opacity-50" />
        <div className="max-w-7xl mx-auto relative z-10 text-center md:text-left">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-bebas text-6xl md:text-8xl mb-2 tracking-tighter leading-none text-ink-black flex flex-col md:flex-row md:gap-4 items-center md:items-baseline justify-center md:justify-start">
              <span>TABLA DE</span> <span className="text-prussian-blue">POSICIONES</span>
            </h1>
            <p className="text-ink-black/40 font-black uppercase tracking-[0.4em] text-xs md:text-sm">
              Temporada 2024 — {selectedDivision?.name} ({selectedDivision?.format})
            </p>
          </motion.div>
        </div>
      </div>

      <main className="flex-grow max-w-7xl w-full mx-auto px-6 pb-20 relative z-10">
        <DivisionSelector 
          selectedDivisionId={selectedDivisionId} 
          onSelect={setSelectedDivisionId} 
        />

        <motion.div
          key={selectedDivisionId}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-12"
        >
          {/* Season Stats Summary */}
          <SeasonStats teams={filteredTeams} />

          {/* Main Table */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="w-2 h-8 bg-prussian-blue" />
              <h2 className="font-bebas text-4xl tracking-wide uppercase text-ink-black">Clasificación {selectedDivision?.name}</h2>
            </div>
            {filteredTeams.length > 0 ? (
              <StandingsTable teams={filteredTeams} />
            ) : (
              <div className="bg-white p-20 rounded-[32px] text-center border border-dashed border-slate-200">
                <p className="font-bebas text-2xl text-slate-300 italic tracking-widest">No hay equipos registrados en esta división aún</p>
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-8 bg-white rounded-3xl border border-prussian-blue/5 shadow-sm">
             <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-ink-black/40">Legenda</span>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-prussian-blue" />
                  <span className="text-xs font-bold uppercase tracking-tight text-ink-black">Playoffs Zone</span>
                </div>
             </div>
             <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-ink-black/40">PJ / PTS</span>
                <span className="text-xs font-bold uppercase tracking-tight text-ink-black">Partidos / Puntos</span>
             </div>
             <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-ink-black/40">GF / GC</span>
                <span className="text-xs font-bold uppercase tracking-tight text-ink-black">Goles Favor / Contra</span>
             </div>
             <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-ink-black/40">DG</span>
                <span className="text-xs font-bold uppercase tracking-tight text-ink-black">Diferencia Goles</span>
             </div>
          </div>
        </motion.div>
      </main>
      
      <PublicFooter />
    </div>
  );
}

