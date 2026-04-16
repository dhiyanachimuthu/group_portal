import { useState } from 'react';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { useApp } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useApp();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      toast({ variant: 'destructive', title: 'Email is required' });
      return;
    }
    if (!password) {
      toast({ variant: 'destructive', title: 'Password is required' });
      return;
    }
    if (password !== 'team123') {
      toast({
        variant: 'destructive',
        title: 'Incorrect password',
        description: 'Please check your password and try again.',
      });
      return;
    }
    setLoading(true);
    const success = login(email.trim().toLowerCase());
    setLoading(false);
    if (success) {
      setLocation('/dashboard');
    } else {
      toast({
        variant: 'destructive',
        title: 'Account not found',
        description: 'This email is not registered in the system. Check for typos.',
      });
    }
  }

  return (
    <div className="min-h-[100dvh] flex flex-col justify-center bg-background p-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-accent/10 blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md mx-auto z-10"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto bg-primary rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-primary/20">
            <span className="text-3xl font-bold text-primary-foreground">X</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Innovate X</h1>
          <p className="text-muted-foreground">Sign in with your team email</p>
        </div>

        <div className="bg-card border shadow-xl rounded-2xl p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="yourname@bitsathy.ac.in"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="h-11"
                required
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="h-11"
                required
                autoComplete="current-password"
              />
            </div>
            <Button type="submit" className="w-full h-11 text-base font-medium" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
