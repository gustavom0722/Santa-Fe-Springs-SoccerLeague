import { Facebook, Instagram } from 'lucide-react';

export default function PublicFooter() {
  return (
    <footer className="bg-white py-16 border-t border-prussian-blue/5 relative overflow-hidden transition-colors duration-500">
      {/* Decorative Gradient */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-32 bg-prussian-blue/5 blur-[120px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col items-center gap-10">
          {/* Logo/Brand */}
          <div className="text-center group cursor-default">
            <h3 className="font-bebas text-3xl md:text-4xl text-ink-black tracking-widest mb-2 transition-colors group-hover:text-prussian-blue"><span className="text-prussian-blue">UNITED CLUBS SOCCER LEAGUE</span></h3>
            <p className="text-ink-black/20 font-black uppercase tracking-[0.4em] text-[10px] md:text-xs">Santa Ana, California</p>
          </div>

          <div className="flex justify-center gap-6">
            <a 
              href="https://www.instagram.com/unitedclubssoccerleague/?hl=en" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="w-12 h-12 bg-prussian-blue/5 rounded-2xl flex items-center justify-center text-ink-black hover:bg-prussian-blue hover:text-white transition-all transform hover:scale-110 active:scale-95 group shadow-sm hover:shadow-lg"
            >
              <Instagram className="w-5 h-5 group-hover:animate-pulse" />
            </a>
            <a 
              href="https://www.facebook.com/unitedclubssoccer/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="w-12 h-12 bg-prussian-blue/5 rounded-2xl flex items-center justify-center text-ink-black hover:bg-prussian-blue hover:text-white transition-all transform hover:scale-110 active:scale-95 group shadow-sm hover:shadow-lg"
            >
              <Facebook className="w-5 h-5 group-hover:animate-pulse" />
            </a>
          </div>

          <div className="w-full h-[1px] bg-prussian-blue/5" />
          
          <div className="flex flex-col md:flex-row items-center justify-between w-full gap-4 text-ink-black/40">
             <p className="font-black uppercase tracking-widest text-[9px] md:text-[10px] text-center md:text-left">
               © {new Date().getFullYear()} United Clubs Soccer League. All Rights Reserved.
             </p>
             <div className="flex items-center gap-6 font-black uppercase tracking-widest text-[9px] md:text-[10px]">
                <span className="hover:text-prussian-blue transition-colors cursor-pointer">Privacy Policy</span>
                <span className="hover:text-prussian-blue transition-colors cursor-pointer">Terms of Service</span>
             </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

