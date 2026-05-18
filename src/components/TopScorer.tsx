import React from 'react'
import { motion } from 'motion/react'
import { Medal } from 'lucide-react'

export function TopScorer() {
  // Using static data as per the design provided, can be made dynamic later
  return (
    <motion.div
      initial={{
        opacity: 0,
        x: -20,
      }}
      animate={{
        opacity: 1,
        x: 0,
      }}
      transition={{
        delay: 0.6,
        duration: 0.5,
      }}
      className="bg-[#0f172a] rounded-xl p-5 border border-[#1e293b] shadow-lg relative overflow-hidden group"
    >
      {/* Decorative background element */}
      <div className="absolute -right-6 -top-6 w-24 h-24 bg-[#d4a853]/10 rounded-full blur-xl group-hover:bg-[#d4a853]/20 transition-colors duration-500" />

      <div className="flex items-start gap-4 relative z-10">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#d4a853] to-amber-700 flex items-center justify-center flex-shrink-0 shadow-[0_0_15px_rgba(212,168,83,0.3)]">
          <Medal className="w-6 h-6 text-[#0f172a]" />
        </div>
        <div>
          <h3 className="text-[#d4a853] text-xs font-bold uppercase tracking-widest mb-1">
            Goleador de la Temporada
          </h3>
          <div className="text-white font-bold text-lg leading-tight">
            Carlos Mendoza
          </div>
          <div className="text-gray-400 text-sm mt-1 flex items-center gap-2">
            <span className="font-medium text-gray-300">TEAM A</span>
            <span className="w-1 h-1 rounded-full bg-gray-600" />
            <span className="font-semibold text-[#d4a853]">12 Goles</span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
