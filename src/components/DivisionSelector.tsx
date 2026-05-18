import { DIVISIONS } from '../constants';
import { DivisionId } from '../types';
import { motion } from 'motion/react';

interface DivisionSelectorProps {
  selectedDivisionId: DivisionId;
  onSelect: (id: DivisionId) => void;
}

export function DivisionSelector({ selectedDivisionId, onSelect }: DivisionSelectorProps) {
  const mayor = DIVISIONS[0];
  const primera = DIVISIONS[1];
  const viernes = DIVISIONS[2];
  const domingo = DIVISIONS[3];

  const renderButton = (division: typeof mayor) => (
    <button
      key={division.id}
      onClick={() => onSelect(division.id)}
      className={`px-3 md:px-5 py-1.5 md:py-2 rounded-lg text-[9px] md:text-[11px] font-black uppercase tracking-[0.05em] md:tracking-[0.15em] transition-all duration-300 border-2 whitespace-nowrap w-full md:w-auto ${
        selectedDivisionId === division.id
          ? 'bg-prussian-blue text-white border-prussian-blue shadow-md scale-105'
          : 'bg-white text-ink-black/40 border-slate-100 hover:border-prussian-blue/30 hover:text-prussian-blue'
      }`}
    >
      {division.name}
    </button>
  );

  return (
    <div className="flex justify-between md:justify-start gap-4 md:gap-2 mb-10 overflow-hidden px-1">
      {/* Group 1: Miércoles */}
      <div className="flex flex-col md:flex-row gap-2 flex-1 md:flex-none">
        {renderButton(mayor)}
        {renderButton(primera)}
      </div>
      
      {/* Group 2: Others */}
      <div className="flex flex-col md:flex-row gap-2 flex-1 md:flex-none">
        {renderButton(viernes)}
        {renderButton(domingo)}
      </div>
    </div>
  );
}
