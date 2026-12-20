import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { AlertBanner } from '../../components/common/AlertBanner';
import { Mail, Lock, Sparkles, Eye, EyeOff, Users, Dumbbell } from 'lucide-react';

const SHOW_DEMO_ACCESS = import.meta.env.DEV;

/**
 * Role-isolated Sign-In page so Trainers and Clients authenticate cleanly
 * through dedicated portal endpoints (/trainer/login vs /client/login).
 */
export function LoginPage({ portal = 'TRAINER' }) {
  const isTrainerPortal = portal === 'TRAINER';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const authData = await login(email.trim(), password, portal);
      if (authData.role === 'TRAINER') {
        navigate('/trainer/dashboard');
      } else {
        navigate('/client/dashboard');
      }
    } catch (err) {
      setError(err?.message || 'Sign in failed. Please check your credentials and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  const PortalIcon = isTrainerPortal ? Users : Dumbbell;

  return (
    <AuthLayout
      title={isTrainerPortal ? 'Trainer Portal Sign In' : 'Client / Athlete Sign In'}
      subtitle={
        isTrainerPortal
          ? 'Sign in with your personal trainer account to manage rosters, tasks, and diet charts'
          : 'Sign in with your client account to track daily habits, workouts, macros, and progress'
      }
    >
      {/* Dedicated Portal Indicator Pill */}
      <div className="mb-5 flex items-center justify-between gap-2 pb-4 border-b border-dark-border">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
            isTrainerPortal
              ? 'bg-lime-dim text-lime border-lime/30'
              : 'bg-accent-cyanDim text-accent-cyan border-accent-cyan/30'
          }`}
        >
          <PortalIcon className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isTrainerPortal ? 'Trainer Access Only' : 'Client Access Only'}</span>
        </span>
      </div>

      {error && <AlertBanner variant="error" message={error} className="mb-5" />}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          placeholder={isTrainerPortal ? 'coach@example.com' : 'athlete@example.com'}
          icon={Mail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          icon={Lock}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="text-dark-muted hover:text-dark-text p-1 transition-colors"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full mt-2"
          isLoading={isLoading}
        >
          {isTrainerPortal ? 'Sign In to Trainer Cockpit' : 'Sign In to Client Portal'}
        </Button>
      </form>

      {/* Role-scoped Quick Demo Access Bar (Development mode only) */}
      {SHOW_DEMO_ACCESS && (
        <div className="mt-6 pt-5 border-t border-dark-border">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-dark-muted uppercase tracking-wider mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-lime" />
            <span>Quick Demo Access (Dev)</span>
          </div>
          {isTrainerPortal ? (
            <button
              type="button"
              onClick={() => handleQuickLogin('trainer@fitness.com', 'password123')}
              className="w-full px-3 py-2.5 rounded-xl bg-dark-secondary hover:bg-dark-cardHover border border-dark-border text-xs font-semibold text-dark-text transition-colors text-left"
            >
              <span className="block text-[10px] text-lime font-bold">Demo Trainer Account</span>
              James Carter · trainer@fitness.com
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleQuickLogin('client@fitness.com', 'password123')}
              className="w-full px-3 py-2.5 rounded-xl bg-dark-secondary hover:bg-dark-cardHover border border-dark-border text-xs font-semibold text-dark-text transition-colors text-left"
            >
              <span className="block text-[10px] text-accent-cyan font-bold">Demo Client Account</span>
              Alex Morgan · client@fitness.com
            </button>
          )}
        </div>
      )}

      <div className="mt-6 text-center text-xs text-dark-muted">
        {isTrainerPortal ? (
          <>
            New personal trainer?{' '}
            <Link to="/trainer/register" className="text-lime font-bold hover:underline">
              Create Trainer Account
            </Link>
          </>
        ) : (
          <>
            Have a trainer invitation?{' '}
            <Link to="/client/register" className="text-lime font-bold hover:underline">
              Client Sign Up (With Invite)
            </Link>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
