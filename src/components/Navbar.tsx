import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LogIn, LayoutDashboard, LogOut, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../types';
import { auth } from '../lib/firebase';

interface NavbarProps {
  user: UserProfile | null;
}

const navLinks = [
  { name: 'Inicio', path: '/' },
  { name: 'Tabla', path: '/tabla' },
  { name: 'Horario', path: '/horario' },
  { name: 'Resultados', path: '/resultados' },
  { name: 'Goleadores', path: '/goleadores' },
  { name: 'Cédula', path: '/cedula' },
  { name: 'Sobre la Liga', path: '/sobre-la-liga' },
];

export default function Navbar({ user }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const handleLogout = async () => {
    await auth.signOut();
    setIsOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md shadow-sm border-b border-prussian-blue/10">
      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-prussian-blue/20 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="flex flex-col">
              <span className="font-bebas text-2xl leading-tight tracking-tight text-ink-black uppercase group-hover:text-prussian-blue transition-colors">Soccer League</span>
              <span className="text-prussian-blue text-[10px] font-black uppercase tracking-[0.3em] leading-none">Santa Ana, CA</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`relative px-4 py-2 text-[11px] font-black uppercase tracking-widest transition-all duration-300 ${isActive ? 'text-prussian-blue scale-105' : 'text-ink-black/60 hover:text-ink-black'}`}
                >
                  {link.name}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute bottom-[-24px] left-0 right-0 h-[3px] bg-prussian-blue rounded-t-md"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="hidden sm:flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <Link to={user.role === 'admin' ? '/admin' : '/referee'} className="text-ink-black/40 hover:text-prussian-blue transition-colors p-2">
                  <LayoutDashboard className="w-5 h-5" />
                </Link>
                <button onClick={handleLogout} className="text-ink-black/40 hover:text-red-500 transition-colors p-2">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="flex items-center gap-2 px-6 py-2.5 rounded-full border border-prussian-blue/20 text-[10px] font-black tracking-widest text-ink-black hover:bg-prussian-blue hover:text-white transition-all duration-500 shadow-sm hover:shadow-lg hover:border-transparent">
                <LogIn className="w-4 h-4" /> LOGIN
              </Link>
            )}
          </div>

          {/* Mobile toggle */}
          <div className="flex lg:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-ink-black p-2">
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-b border-prussian-blue/10 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-8 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center justify-between px-6 py-4 rounded-2xl text-[12px] font-black uppercase tracking-widest transition-all ${location.pathname === link.path ? 'bg-prussian-blue text-white shadow-lg' : 'text-ink-black/60 hover:bg-prussian-blue/5'}`}
                >
                  {link.name}
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </Link>
              ))}
              
              <div className="pt-6 flex flex-col gap-3 px-6">
                {user ? (
                   <>
                    <Link to={user.role === 'admin' ? '/admin' : '/referee'} onClick={() => setIsOpen(false)} className="flex items-center gap-3 text-ink-black/60 font-black text-[10px] tracking-widest uppercase hover:text-prussian-blue">
                      <LayoutDashboard className="w-4 h-4" /> Dashboard
                    </Link>
                    <button onClick={handleLogout} className="flex items-center gap-3 text-red-500 font-black text-[10px] tracking-widest uppercase mt-2">
                      <LogOut className="w-4 h-4" /> Salir
                    </button>
                   </>
                ) : (
                  <Link to="/login" onClick={() => setIsOpen(false)} className="flex items-center gap-2 text-prussian-blue font-black text-[10px] tracking-widest uppercase">
                    <LogIn className="w-4 h-4" /> Entrar
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
