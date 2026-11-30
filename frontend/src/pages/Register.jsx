import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, AtSign, Mail, Lock, Eye, EyeOff, Check, X as XIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { useAuthStore } from '@/store/authStore';
import { BRAND } from '@/config/brand';

const TAKEN_USERNAMES = [
  'am',
  'alexm',
  'maya.k',
  'maya',
  'rohanv',
  'rohan',
  'priya.k',
  'priya',
  'devanand',
  'tara.m',
  'akash.p',
  'saanvi.k',
];

/**
 * Mock function to verify if username is available
 */
export function checkUsernameAvailability(rawUsername) {
  const clean = (rawUsername || '').toLowerCase().trim().replace(/^@/, '');
  if (!clean) return { valid: false, message: '' };
  if (clean.length < 3) return { valid: false, message: 'Must be at least 3 characters' };
  if (TAKEN_USERNAMES.includes(clean)) {
    return { valid: false, message: 'Username already taken' };
  }
  return { valid: true, message: 'Username is available' };
}

export function Register() {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const [touched, setTouched] = useState({
    name: false,
    username: false,
    email: false,
    password: false,
  });

  const { register } = useAuthStore();
  const navigate = useNavigate();

  // Validations
  const usernameStatus = checkUsernameAvailability(username);
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isPasswordValid = password.length >= 8;
  const isNameValid = name.trim().length > 0;

  const isFormValid =
    isNameValid &&
    usernameStatus.valid &&
    isEmailValid &&
    isPasswordValid;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!isFormValid) {
      setTouched({ name: true, username: true, email: true, password: true });
      return;
    }

    setIsLoading(true);
    try {
      const result = await register({
        name: name.trim(),
        username: username.trim().toLowerCase().replace(/^@/, ''),
        email: email.trim().toLowerCase(),
        password,
      });

      if (!result.success) {
        setServerError(result.error || 'Registration failed');
      } else {
        navigate('/');
      }
    } catch {
      setServerError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4 antialiased selection:bg-accent/20">
      {/* Centred white card (290px wide) */}
      <Card className="w-[290px] bg-card border border-line rounded-card p-6 shadow-card space-y-4">
        {/* Logo and Tagline at the top */}
        <div className="flex flex-col items-center justify-center text-center space-y-1">
          <Logo size="lg" asLink={false} />
          <p className="text-[11px] text-muted leading-tight">{BRAND.tagline}</p>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {serverError && (
            <p className="text-[11px] text-rose-500 font-medium text-center">
              {serverError}
            </p>
          )}

          {/* 1. Name input with icon prefix */}
          <div className="space-y-1">
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-muted absolute left-3 pointer-events-none stroke-[1.75]" />
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!touched.name) setTouched((prev) => ({ ...prev, name: true }));
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                placeholder="Full name"
                required
                className="w-full bg-card border border-line rounded-[8px] pl-9 pr-3 py-2 text-xs text-ink placeholder:text-muted focus:outline-none focus:border-accent transition-colors"
              />
            </div>
            {touched.name && !isNameValid && (
              <p className="text-[10px] text-rose-500 pl-1">Name is required</p>
            )}
          </div>

          {/* 2. Username input with availability check */}
          <div className="space-y-1">
            <div className="relative flex items-center">
              <AtSign className="w-4 h-4 text-muted absolute left-3 pointer-events-none stroke-[1.75]" />
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (!touched.username) setTouched((prev) => ({ ...prev, username: true }));
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, username: true }))}
                placeholder="Username"
                required
                className="w-full bg-card border border-line rounded-[8px] pl-9 pr-8 py-2 text-xs text-ink placeholder:text-muted focus:outline-none focus:border-accent transition-colors"
              />
              {username.trim() && (
                <span className="absolute right-2.5">
                  {usernameStatus.valid ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500 stroke-[2.5]" />
                  ) : (
                    <XIcon className="w-3.5 h-3.5 text-rose-500 stroke-[2.5]" />
                  )}
                </span>
              )}
            </div>
            {touched.username && usernameStatus.message && (
              <p
                className={`text-[10px] pl-1 font-medium ${
                  usernameStatus.valid ? 'text-emerald-600' : 'text-rose-500'
                }`}
              >
                {usernameStatus.message}
              </p>
            )}
          </div>

          {/* 3. Email input with format validation */}
          <div className="space-y-1">
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-muted absolute left-3 pointer-events-none stroke-[1.75]" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (!touched.email) setTouched((prev) => ({ ...prev, email: true }));
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                placeholder="Email"
                required
                className="w-full bg-card border border-line rounded-[8px] pl-9 pr-3 py-2 text-xs text-ink placeholder:text-muted focus:outline-none focus:border-accent transition-colors"
              />
            </div>
            {touched.email && email.length > 0 && !isEmailValid && (
              <p className="text-[10px] text-rose-500 pl-1">
                Enter a valid email address
              </p>
            )}
          </div>

          {/* 4. Password input with at least 8 chars & show/hide toggle */}
          <div className="space-y-1">
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-muted absolute left-3 pointer-events-none stroke-[1.75]" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (!touched.password) setTouched((prev) => ({ ...prev, password: true }));
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                placeholder="Password (min 8 chars)"
                required
                className="w-full bg-card border border-line rounded-[8px] pl-9 pr-8 py-2 text-xs text-ink placeholder:text-muted focus:outline-none focus:border-accent transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 text-muted hover:text-ink transition-colors cursor-pointer p-0.5"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" />
                ) : (
                  <Eye className="w-3.5 h-3.5 stroke-[1.75]" />
                )}
              </button>
            </div>
            {touched.password && password.length > 0 && !isPasswordValid && (
              <p className="text-[10px] text-rose-500 pl-1">
                Password must be at least 8 characters
              </p>
            )}
          </div>

          {/* Full-width orange button */}
          <Button
            type="submit"
            variant="primary"
            disabled={isLoading || (touched.username && !isFormValid)}
            className="w-full bg-accent hover:bg-accent-hover text-white py-2.5 rounded-button text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-50"
          >
            {isLoading ? 'Creating account...' : 'Sign up'}
          </Button>
        </form>

        {/* Already on Ripple? Log in link */}
        <div className="text-center text-[11px] text-muted pt-1">
          <span>Already on {BRAND.name}? </span>
          <Link to="/login" className="text-accent font-semibold hover:underline">
            Log in
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default Register;