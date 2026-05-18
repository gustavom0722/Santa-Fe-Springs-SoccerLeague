import { Calendar, Download, FileText } from 'lucide-react';
import { Button } from '../../components/ui/button';
import PublicFooter from '../../components/PublicFooter';
import { motion } from 'motion/react';

export default function CedulaPage() {
  return (
    <div className="bg-alabaster-grey min-h-screen flex flex-col font-outfit text-ink-black selection:bg-prussian-blue selection:text-white transition-colors duration-500">
      {/* Immersive Header */}
      <section className="relative pt-20 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-prussian-blue/5 via-transparent to-transparent opacity-50" />
        <div className="max-w-7xl mx-auto relative z-10 text-center md:text-left">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-bebas text-6xl md:text-8xl mb-2 tracking-tighter leading-none text-ink-black flex flex-col md:flex-row md:gap-4 items-center md:items-baseline justify-center md:justify-start">
              <span>CÉDULA</span> <span className="text-prussian-blue">OFICIAL</span>
            </h1>
            <p className="text-ink-black/40 font-black uppercase tracking-[0.4em] text-xs md:text-sm">
              Formato de partido listo para descargar e imprimir
            </p>
          </motion.div>
        </div>
      </section>

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 pb-24">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-prussian-blue/5 rounded-[3rem] p-12 md:p-24 text-center relative overflow-hidden group shadow-xl"
        >
          {/* Background Decorative Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-prussian-blue/5 rounded-full blur-[100px] -mr-32 -mt-32 transition-all group-hover:bg-prussian-blue/10 duration-700" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-prussian-blue/5 rounded-full blur-[80px] -ml-24 -mb-24 transition-all group-hover:bg-prussian-blue/10 duration-700" />
          
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-24 h-24 rounded-3xl bg-prussian-blue/5 flex items-center justify-center mb-10 border border-prussian-blue/10 group-hover:border-prussian-blue/30 transition-all transform group-hover:rotate-6 duration-500">
               <FileText className="w-12 h-12 text-prussian-blue" />
            </div>
            
            <h3 className="font-bebas text-3xl md:text-4xl mb-6 tracking-wide text-ink-black group-hover:text-prussian-blue transition-colors uppercase">Listo para el Terreno de Juego</h3>
            
            <p className="max-w-xl mx-auto text-ink-black/40 font-black leading-relaxed mb-16 uppercase tracking-[0.2em] text-[10px] md:text-xs">
              MANTÉN EL ORDEN Y LA PROFESIONALIDAD EN CADA ENCUENTRO. <br className="hidden md:block" />
              DESCARGA EL FORMATO OFICIAL PDF Y ASEGURA EL REGISTRO CORRECTO DE GOLES, CAMBIOS Y TARJETAS.
            </p>
            
            <motion.a 
              href="https://gustavom0722.github.io/unitedclubssoccerleague/assets/cedula.pdf" 
              target="_blank" 
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-4 bg-prussian-blue hover:bg-ink-black text-white font-bebas text-2xl md:text-3xl px-12 md:px-16 py-6 md:py-8 rounded-2xl shadow-xl transition-all uppercase tracking-wide group"
            >
              <Download className="w-6 h-6 md:w-8 md:h-8 group-hover:animate-bounce" />
              Descargar Cédula PDF
            </motion.a>
            
            <div className="mt-12 flex items-center gap-4 text-ink-black/20">
               <div className="h-[1px] w-12 bg-prussian-blue/10" />
               <span className="font-bebas text-sm uppercase tracking-widest leading-none">United Clubs Soccer League</span>
               <div className="h-[1px] w-12 bg-prussian-blue/10" />
            </div>
          </div>
        </motion.div>
      </main>

      <PublicFooter />
    </div>
  );
}

