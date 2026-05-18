import React from 'react'
import { motion } from 'motion/react'
import { Goal, CalendarDays, TrendingUp, Trophy } from 'lucide-react'
import { Team } from '../types'

interface SeasonStatsProps {
  teams: Team[]
}

export function SeasonStats({ teams }: SeasonStatsProps) {
  // Derive some stats from live data
  const totalGoals = teams.reduce((acc, team) => acc + team.goalsFor, 0)
  const totalPlayed = teams.reduce((acc, team) => acc + team.played, 0) / 2 // each match counted twice
  const goalsPerMatch = totalPlayed > 0 ? (totalGoals / totalPlayed).toFixed(1) : '0.0'
  const leader = teams.length > 0 ? [...teams].sort((a, b) => b.points - a.points)[0]?.name : '---'

  const stats = [
    {
      label: 'Total Goles',
      value: totalGoals.toString(),
      icon: Goal,
      color: 'text-prussian-blue',
      bg: 'bg-prussian-blue/10',
    },
    {
      label: 'Partidos Jugados',
      value: Math.floor(totalPlayed).toString(),
      icon: CalendarDays,
      color: 'text-dusk-blue',
      bg: 'bg-dusk-blue/10',
    },
    {
      label: 'Goles / Partido',
      value: goalsPerMatch,
      icon: TrendingUp,
      color: 'text-dusty-denim',
      bg: 'bg-dusty-denim/10',
    },
    {
      label: 'Equipo Líder',
      value: leader,
      icon: Trophy,
      color: 'text-prussian-blue',
      bg: 'bg-prussian-blue/5',
    },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: index * 0.1,
            duration: 0.5,
          }}
          className="bg-white rounded-2xl p-6 border border-prussian-blue/5 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className={`p-2.5 rounded-xl ${stat.bg}`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <span className="text-[10px] font-black text-ink-black/40 uppercase tracking-[0.2em]">
              {stat.label}
            </span>
          </div>
          <div className="font-bebas text-3xl md:text-4xl text-ink-black mt-1 truncate">
            {stat.value}
          </div>
        </motion.div>
      ))}
    </div>
  )
}
