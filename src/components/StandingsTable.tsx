import React from 'react'
import { motion } from 'motion/react'
import { Team } from '../types'

interface StandingsTableProps {
  teams: Team[]
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
}

const rowVariants = {
  hidden: { opacity: 0, x: -10 },
  show: {
    opacity: 1,
    x: 0,
    transition: { type: 'spring', stiffness: 300, damping: 24 },
  },
}

export function StandingsTable({ teams }: StandingsTableProps) {
  const sortedTeams = [...teams].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    return b.goalDifference - a.goalDifference
  })

  return (
    <div className="w-full bg-white rounded-[2rem] border border-prussian-blue/5 shadow-xl overflow-hidden">
      <div className="overflow-x-auto md:overflow-x-visible">
        <table className="w-full text-left border-collapse whitespace-nowrap md:whitespace-normal">
          <thead>
            <tr className="bg-prussian-blue/5 text-[9px] md:text-[10px] uppercase font-black tracking-tight md:tracking-[0.3em] text-ink-black/40">
              <th className="px-0.5 md:px-8 py-3 md:py-6 w-6 md:w-16 text-center">POS</th>
              <th className="px-1 md:px-4 py-3 md:py-6">EQUIPO</th>
              <th className="px-0.5 md:px-4 py-3 md:py-6 text-center">PJ</th>
              <th className="px-0.5 md:px-4 py-3 md:py-6 text-center">JG</th>
              <th className="px-0.5 md:px-4 py-3 md:py-6 text-center">JE</th>
              <th className="px-0.5 md:px-4 py-3 md:py-6 text-center">JP</th>
              <th className="px-0.5 md:px-4 py-3 md:py-6 text-center">GF</th>
              <th className="px-0.5 md:px-4 py-3 md:py-6 text-center">GC</th>
              <th className="px-0.5 md:px-4 py-3 md:py-6 text-center">DG</th>
              <th className="px-1 md:px-8 py-3 md:py-6 text-prussian-blue text-center md:text-right font-black">PTS</th>
            </tr>
          </thead>
          <motion.tbody
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="divide-y divide-prussian-blue/5"
          >
            {sortedTeams.map((team, index) => (
              <motion.tr
                key={team.id}
                variants={rowVariants}
                className="group hover:bg-prussian-blue/5 transition-all duration-300"
              >
                <td className="px-0.5 md:px-8 py-2 md:py-5 text-center">
                   <div className={`w-5 h-5 md:w-10 md:h-10 rounded-md md:rounded-xl flex items-center justify-center font-bebas text-[11px] md:text-xl mx-auto transition-all transform group-hover:scale-110 ${
                     index === 0 ? 'bg-prussian-blue text-white shadow-lg shadow-prussian-blue/20' : 
                     index === 1 ? 'bg-dusk-blue text-white shadow-lg shadow-dusk-blue/20' : 
                     index === 2 ? 'bg-dusty-denim text-white shadow-lg shadow-dusty-denim/20' : 
                     'bg-prussian-blue/5 text-ink-black/20'
                   }`}>
                     {index + 1}
                   </div>
                </td>
                <td className="px-1 md:px-4 py-2 md:py-5">
                  <div className="flex items-center gap-1 md:gap-4 font-black">
                    <div className="hidden sm:flex w-10 h-10 bg-prussian-blue/5 rounded-xl items-center justify-center font-bebas text-xl text-prussian-blue/50 group-hover:text-white group-hover:bg-prussian-blue transition-all shadow-sm">
                      {team.name.charAt(0)}
                    </div>
                    <span className="font-outfit font-black text-[10px] md:text-lg tracking-tight text-ink-black group-hover:text-prussian-blue transition-colors uppercase whitespace-normal leading-[0.8] max-w-[80px] md:max-w-none">
                      {team.name}
                    </span>
                  </div>
                </td>
                <td className="px-0.5 md:px-4 py-2 md:py-5 text-center font-bebas text-[12px] md:text-xl text-ink-black/60 group-hover:text-ink-black transition-colors">
                  {team.played}
                </td>
                <td className="px-0.5 md:px-4 py-2 md:py-5 text-center font-bebas text-[12px] md:text-xl text-ink-black/60 group-hover:text-ink-black transition-colors">
                  {team.won}
                </td>
                <td className="px-0.5 md:px-4 py-2 md:py-5 text-center font-bebas text-[12px] md:text-xl text-ink-black/60 group-hover:text-ink-black transition-colors">
                  {team.drawn}
                </td>
                <td className="px-0.5 md:px-4 py-2 md:py-5 text-center font-bebas text-[12px] md:text-xl text-ink-black/60 group-hover:text-ink-black transition-colors">
                  {team.lost}
                </td>
                <td className="px-0.5 md:px-4 py-2 md:py-5 text-center font-bebas text-[12px] md:text-xl text-ink-black/60 group-hover:text-ink-black transition-colors">
                  {team.goalsFor}
                </td>
                <td className="px-0.5 md:px-4 py-2 md:py-5 text-center font-bebas text-[12px] md:text-xl text-ink-black/60 group-hover:text-ink-black transition-colors">
                  {team.goalsAgainst}
                </td>
                <td className="px-0.5 md:px-4 py-2 md:py-5 text-center font-bebas text-[12px] md:text-xl">
                  <span className={`${team.goalDifference > 0 ? 'text-dusk-blue font-bold' : team.goalDifference < 0 ? 'text-red-500 font-bold' : 'text-ink-black/20'}`}>
                    {team.goalDifference > 0 ? `+${team.goalDifference}` : team.goalDifference}
                  </span>
                </td>
                <td className="px-1 md:px-8 py-2 md:py-5 text-center md:text-right">
                  <span className="font-bebas text-lg md:text-4xl font-black text-prussian-blue group-hover:scale-110 transition-all duration-300 transform inline-block">
                    {team.points}
                  </span>
                </td>
              </motion.tr>
            ))}
          </motion.tbody>
        </table>
      </div>
    </div>
  )
}

