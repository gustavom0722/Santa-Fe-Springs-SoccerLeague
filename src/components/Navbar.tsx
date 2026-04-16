import { Link, useNavigate } from 'react-router-dom';
import { Trophy, LogOut, User, LayoutDashboard, LogIn } from 'lucide-react';
import { auth } from '../lib/firebase';
import { UserProfile } from '../types';
import { Button } from './ui/button';

interface NavbarProps {
  user: UserProfile | null;
}

export default function Navbar({ user }: NavbarProps) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/');
  };

  return (
    <nav className="bg-primary-blue text-white sticky top-0 z-50 shadow-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex flex-col leading-tight">
          <span className="font-serif font-black text-xl italic tracking-tighter uppercase">United Clubs</span>
          <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-white/70">Soccer League</span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link to="/" className="text-sm font-bold uppercase tracking-widest hover:text-accent-blue transition-colors">Inicio</Link>
          <button onClick={() => navigate('/?tab=standings')} className="text-sm font-bold uppercase tracking-widest hover:text-accent-blue transition-colors">Tabla</button>
          <button onClick={() => navigate('/?tab=matches')} className="text-sm font-bold uppercase tracking-widest hover:text-accent-blue transition-colors">Horario</button>
          <button onClick={() => navigate('/?tab=results')} className="text-sm font-bold uppercase tracking-widest hover:text-accent-blue transition-colors">Resultados</button>
          <button onClick={() => navigate('/?tab=stats')} className="text-sm font-bold uppercase tracking-widest hover:text-accent-blue transition-colors">Goleadores</button>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link to={user.role === 'admin' ? '/admin' : '/referee'}>
                <Button variant="ghost" className="flex items-center gap-2 text-white hover:text-accent-blue hover:bg-white/10">
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden sm:inline text-xs font-bold uppercase tracking-widest">Panel</span>
                </Button>
              </Link>
              <Button variant="outline" size="icon" onClick={handleLogout} title="Logout" className="border-white/20 text-white hover:bg-white/10 rounded-full">
                <LogOut className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <Link to="/login">
              <Button variant="outline" className="text-[10px] font-black uppercase tracking-widest border-white/30 text-white hover:bg-white/10 hover:text-white rounded-full px-4 h-8 transition-all">
                Login
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
