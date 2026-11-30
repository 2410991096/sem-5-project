import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { useAuthStore } from '@/store/authStore';
import { BRAND } from '@/config/brand';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both email/username and password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await login(email.trim(), password);
      if (!res.success) {
        setError(res.error || 'Invalid credentials');
      } else {
        navigate(from, { replace: true });
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4 antialiased selection:bg-accent/20">
      {/* Centred white card (290px wide) */}
      <Card className="w-[290px] bg-card border border-line rounded-card p-6 shadow-card space-y-5">
        {/* Logo and Tagline at the top */}
        <div className="flex flex-col items-center justify-center text-center space-y-1">
          <Logo size="lg" asLink={false} />
          <p className="text-[11px] text-muted leading-tight">{BRAND.tagline}</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {error && (
            <p className="text-[11px] text-rose-500 font-medium text-center">
              {error}
            </p>
          )}

          {/* Email input with icon prefix */}
          <div className="relative flex items-center">
            <Mail className="w-4 h-4 text-muted absolute left-3 pointer-events-none stroke-[1.75]" />
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email or username"
              required
              className="w-full bg-card border border-line rounded-[8px] pl-9 pr-3 py-2.5 text-xs text-ink placeholder:text-muted focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          {/* Password input with icon prefix & show/hide toggle */}
          <div className="relative flex items-center">
            <Lock className="w-4 h-4 text-muted absolute left-3 pointer-events-none stroke-[1.75]" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              className="w-full bg-card border border-line rounded-[8px] pl-9 pr-9 py-2.5 text-xs text-ink placeholder:text-muted focus:outline-none focus:border-accent transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 text-muted hover:text-ink transition-colors cursor-pointer p-0.5"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" />
              ) : (
                <Eye className="w-3.5 h-3.5 stroke-[1.75]" />
              )}
            </button>
          </div>

          {/* Full-width orange button */}
          <Button
            type="submit"
            variant="primary"
            disabled={isLoading}
            className="w-full bg-accent hover:bg-accent-hover text-white py-2.5 rounded-button text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            {isLoading ? 'Logging in...' : 'Log in'}
          </Button>
        </form>

        {/* New to Ripple? Sign up link */}
        <div className="text-center text-[11px] text-muted pt-1">
          <span>New to {BRAND.name}? </span>
          <Link
            to="/register"
            className="text-accent font-semibold hover:underline"
          >
            Sign up
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default Login;