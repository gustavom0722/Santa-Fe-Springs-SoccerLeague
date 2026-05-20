import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { UserProfile } from './types';
import { Toaster } from 'sonner';

// Pages
import PublicHome from './pages/PublicHome';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import RefereeDashboard from './pages/RefereeDashboard';
import StandingsPage from './pages/public/StandingsPage';
import MatchesPage from './pages/public/MatchesPage';
import ResultsPage from './pages/public/ResultsPage';
import StatsPage from './pages/public/StatsPage';
import CedulaPage from './pages/public/CedulaPage';
import AboutPage from './pages/public/AboutPage';
import Navbar from './components/Navbar';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            setUser(userDoc.data() as UserProfile);
          }
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Auth error:", err);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white text-prussian-blue font-bold">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-prussian-blue mr-3"></div>
        Cargando United Clubs Soccer League...
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 font-montserrat">
        <Navbar user={user} />
        <Routes>
          <Route path="/" element={<PublicHome />} />
          <Route path="/tabla" element={<StandingsPage />} />
          <Route path="/horario" element={<MatchesPage />} />
          <Route path="/resultados" element={<ResultsPage />} />
          <Route path="/goleadores" element={<StatsPage />} />
          <Route path="/cedula" element={<CedulaPage />} />
          <Route path="/sobre-la-liga" element={<AboutPage />} />
          <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/referee'} /> : <Login />} />
          
          <Route 
            path="/admin/*" 
            element={user?.role === 'admin' ? <AdminDashboard user={user} /> : <Navigate to="/login" />} 
          />
          
          <Route 
            path="/referee/*" 
            element={user?.role === 'referee' ? <RefereeDashboard /> : <Navigate to="/login" />} 
          />
        </Routes>
        <Toaster position="top-right" />
      </div>
    </Router>
  );
}
