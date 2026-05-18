import { useState, useEffect, useMemo } from 'react';
import { firebaseService } from '../../lib/firebaseService';
import { Player, Team, DivisionId } from '../../types';
import { Star, Trophy } from 'lucide-react';
import PublicFooter from '../../components/PublicFooter';
import { motion, AnimatePresence } from 'motion/react';
import { DivisionSelector } from '../../components/DivisionSelector';
import { DIVISIONS } from '../../constants';

export default function StatsPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDivisionId, setSelectedDivisionId] = useState<DivisionId>(DIVISIONS[0].id);

  useEffect(() => {
    const unsubTeams = firebaseService.subscribeToCollection('teams', (data) => {
      setTeams(data);
    });

    const unsubPlayers = firebaseService.subscribeToCollection('players', (data) => {
      setPlayers(data);
      setLoading(false);
    });

    return () => {
      unsubTeams();
      unsubPlayers();
    };
  }, []);

  const selectedDivision = DIVISIONS.find(d => d.id === selectedDivisionId);

  const filteredPlayers = useMemo(() => {
    // Note: teams are filtered by divisionId
    // We only want players from teams in the selected division
    const divisionTeamIds = teams
      .filter(t => t.divisionId === selectedDivisionId)
      .map(t => t.id);

    return players
      .filter(p => divisionTeamIds.includes(p.teamId))
      .sort((a, b) => b.goalsCount - a.goalsCount)
      .slice(0, 20);
  }, [players, teams, selectedDivisionId]);

  if (loading) return (
    <div className="min-h-screen bg-alabaster-grey flex items-center justify-center">
       <div className="font-bebas text-4xl text-prussian-blue animate-pulse tracking-widest uppercase">Cargando Goleadores...</div>
    </div>
  );

  return (
    <div className="bg-alabaster-grey min-h-screen flex flex-col font-outfit text-ink-black selection:bg-prussian-blue selection:text-white transition-colors duration-500">
      {/* Immersive Header */}
      <section className="relative pt-20 pb-12 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-prussian-blue/5 via-transparent to-transparent opacity-50" />
        <div className="max-w-7xl mx-auto relative z-10 text-center md:text-left">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-bebas text-6xl md:text-8xl mb-2 tracking-tighter leading-none text-ink-black flex flex-col md:flex-row md:gap-4 items-center md:items-baseline justify-center md:justify-start">
              <span>LÍDERES DE</span> <span className="text-prussian-blue">GOLEO</span>
            </h1>
            <p className="text-ink-black/40 font-black uppercase tracking-[0.4em] text-xs md:text-sm">
              Temporada 2024 — {selectedDivision?.name} ({selectedDivision?.format})
            </p>
          </motion.div>
        </div>
      </section>

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 pb-24 relative z-10">
        <DivisionSelector 
          selectedDivisionId={selectedDivisionId} 
          onSelect={setSelectedDivisionId} 
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={selectedDivisionId}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="bg-white border border-prussian-blue/5 rounded-[2rem] overflow-hidden shadow-xl"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-prussian-blue/5 text-[10px] uppercase font-black tracking-[0.3em] text-ink-black/40">
                    <th className="px-8 py-6 w-16 text-center">RANK</th>
                    <th className="px-6 py-6">JUGADOR / EQUIPO</th>
                    <th className="px-8 py-6 text-prussian-blue text-right font-black">GOLES</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-prussian-blue/5">
                  {filteredPlayers.map((player, index) => {
                    const team = teams.find(t => t.id === player.teamId);
                    return (
                      <motion.tr 
                        key={player.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group hover:bg-prussian-blue/5 transition-all duration-300"
                      >
                        <td className="px-8 py-6 text-center">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bebas text-xl mx-auto transition-all transform group-hover:scale-110 shadow-sm ${
                            index === 0 ? 'bg-prussian-blue text-white shadow-lg shadow-prussian-blue/20' : 
                            index === 1 ? 'bg-dusk-blue text-white shadow-md' : 
                            index === 2 ? 'bg-dusty-denim text-white shadow-sm' : 
                            'bg-prussian-blue/5 text-ink-black/20'
                          }`}>
                            {index + 1}
                          </div>
                        </td>
                        <td className="px-6 py-6">
                          <div className="flex flex-col">
                            <span className="font-bebas text-2xl md:text-3xl tracking-wide group-hover:text-prussian-blue transition-colors text-ink-black">{player.name}</span>
                            <span className="text-[10px] font-black uppercase tracking-widest text-prussian-blue/60 group-hover:text-prussian-blue transition-colors">{team?.name || '---'}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="flex items-center justify-end gap-3 group-hover:scale-110 transition-transform origin-right">
                            {index === 0 && <Trophy className="w-5 h-5 text-prussian-blue animate-bounce" />}
                            <span className="font-bebas text-5xl md:text-6xl text-ink-black group-hover:text-prussian-blue transition-colors">
                              {player.goalsCount}
                            </span>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                  {filteredPlayers.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-40 text-center">
                          <Star className="w-20 h-20 text-ink-black/10 mx-auto mb-6" />
                          <p className="text-ink-black/20 font-bebas text-3xl tracking-[0.2em] uppercase">No hay goleadores en esta división aún</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </AnimatePresence>
      </main>
      <PublicFooter />
    </div>
  );
}

