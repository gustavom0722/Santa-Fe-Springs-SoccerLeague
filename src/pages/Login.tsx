import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Trophy, LogIn } from 'lucide-react';
import { toast } from 'sonner';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user profile exists
      let userDoc = await getDoc(doc(db, 'users', user.uid));
      let role = 'referee';
      
      if (!userDoc.exists()) {
        // Look for pre-created profile by email
        if (user.email) {
          const q = query(collection(db, 'users'), where('email', '==', user.email));
          const querySnapshot = await getDocs(q);
          
          if (!querySnapshot.empty) {
            const preDoc = querySnapshot.docs[0];
            const preData = preDoc.data();
            role = preData.role;
            
            // Migrate to UID-based doc
            try {
              await setDoc(doc(db, 'users', user.uid), {
                ...preData,
                uid: user.uid,
                name: user.displayName || preData.name || 'Anonymous' // Prefer Google name if available
              });
              
              // Delete old doc if it wasn't the UID
              if (preDoc.id !== user.uid) {
                // Try to delete but don't block login if it fails
                deleteDoc(preDoc.ref).catch(err => {
                  console.error('Failed to delete old pre-profile doc:', err);
                });
              }
              toast.success('Account linked successfully');
            } catch (err: any) {
              console.error('Migration error:', err);
              toast.error('Error linking account: ' + err.message);
              // Fallback: Use default creation logic below if migration failed
              return; // Stop here if we had a hard error to prevent double logic
            }
          } else {
            // Create default profile
            role = user.email === 'gusmata722@gmail.com' ? 'admin' : 'referee';
            await setDoc(doc(db, 'users', user.uid), {
              uid: user.uid,
              email: user.email,
              name: user.displayName || 'Anonymous',
              role: role
            });
            toast.success(`Account created as ${role}`);
          }
        } else {
          // No email from provider, just create default
          await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            email: 'no-email',
            name: user.displayName || 'Anonymous',
            role: 'referee'
          });
          toast.success('Account created (no email provided)');
        }
      } else {
        role = userDoc.data()?.role || 'referee';
      }
      
      navigate(role === 'admin' ? '/admin' : '/referee');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));
      const role = userDoc.exists() ? userDoc.data().role : 'referee';
      navigate(role === 'admin' ? '/admin' : '/referee');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-alabaster-grey font-outfit">
      <Card className="w-full max-w-md rounded-[2.5rem] border-prussian-blue/5 shadow-2xl bg-white overflow-hidden">
        <CardHeader className="space-y-4 text-center bg-prussian-blue/5 border-b border-prussian-blue/5 pb-12 pt-12">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-white rounded-3xl shadow-sm border border-prussian-blue/10 transform -rotate-6">
              <Trophy className="w-10 h-10 text-prussian-blue" />
            </div>
          </div>
          <div className="space-y-1">
            <CardTitle className="text-4xl font-bebas text-ink-black tracking-wide uppercase">United Clubs Soccer League</CardTitle>
            <CardDescription className="text-prussian-blue font-black text-[10px] uppercase tracking-[0.4em]">
              Centro de Control Oficial
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-8 pt-10 px-10">
          <form onSubmit={handleEmailLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-ink-black/40 font-black text-[10px] uppercase tracking-widest ml-1">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="ejemplo@ucsl.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-2xl border-prussian-blue/10 focus:ring-prussian-blue focus:border-prussian-blue h-12 bg-alabaster-grey/20"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-ink-black/40 font-black text-[10px] uppercase tracking-widest ml-1">Contraseña</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-2xl border-prussian-blue/10 focus:ring-prussian-blue focus:border-prussian-blue h-12 bg-alabaster-grey/20"
                required
              />
            </div>
            <Button 
              type="submit"
              className="w-full rounded-2xl bg-prussian-blue hover:bg-ink-black text-white font-bebas text-2xl h-14 transition-all shadow-lg hover:shadow-prussian-blue/20" 
              disabled={loading}
            >
              {loading ? 'Iniciando...' : 'Entrar'}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-prussian-blue/10" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase">
              <span className="bg-white px-4 text-ink-black/20 font-black tracking-widest">O continúa con</span>
            </div>
          </div>

          <Button 
            variant="outline" 
            className="w-full rounded-2xl border-prussian-blue/10 text-ink-black font-bebas text-xl h-14 hover:bg-prussian-blue/5 transition-all flex items-center justify-center gap-3" 
            onClick={handleGoogleLogin}
            disabled={loading}
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Google OAuth
          </Button>
        </CardContent>
        <CardFooter className="flex justify-center border-t border-prussian-blue/5 bg-prussian-blue/5 py-6">
          <p className="text-[10px] text-ink-black/30 font-black uppercase tracking-widest">
            Acceso restringido para personal autorizado
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
