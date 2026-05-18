import React from 'react'
import { motion } from 'motion/react'
import { CalendarClock } from 'lucide-react'

export function UpcomingMatch() {
  return (
    <motion.div
      initial={{
        opacity: 0,
        x: 20,
      }}
      animate={{
        opacity: 1,
        x: 0,
      }}
      transition={{
        delay: 0.7,
        duration: 0.5,
      }}
      className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow duration-300"
    >
      {/* Left accent border */}
      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#d4a853]" />

      <div className="flex items-start gap-4 pl-2">
        <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center flex-shrink-0 text-[#d4a853]">
          <CalendarClock className="w-5 h-5" />
        </div>
        <div className="flex-grow">
          <h3 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">
            Próximo Partido Destacado
          </h3>
          <div className="flex items-center justify-between mt-2">
            <div className="font-bold text-[#0f172a] text-base">TEAM A</div>
            <div className="px-2 py-0.5 bg-gray-100 rounded text-xs font-bold text-gray-500">
              VS
            </div>
            <div className="font-bold text-[#0f172a] text-base">TEAM B</div>
          </div>
          <div className="text-sm text-gray-600 mt-3 font-medium flex items-center gap-2">
            Sábado 15 de Junio <span className="text-gray-300">•</span> 3:00 PM
          </div>
        </div>
      </div>
    </motion.div>
  )
}
