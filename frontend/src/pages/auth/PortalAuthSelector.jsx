import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Dumbbell, Ticket, Users } from 'lucide-react';
import { AuthLayout } from '../../components/layout/AuthLayout';

/**
 * Portal chooser shown only when someone visits generic /login or /register
 * so Trainer and Client portals always remain strictly separated.
 */
export function PortalAuthSelector({ mode = 'login' }) {
  const isRegister = mode === 'register';

  return (
    <AuthLayout
      title={isRegister ? 'Choose Account Type' : 'Choose Sign-In Portal'}
      subtitle={
        isRegister
          ? 'Trainer coaching accounts and invite-only client accounts use separate onboarding.'
          : 'Select your role portal below to sign in securely.'
      }
    >
      <div className="space-y-3.5">
        <Link
          to={isRegister ? '/trainer/register' : '/trainer/login'}
          className="group flex items-start justify-between gap-3 p-4 rounded-xl bg-dark-secondary border border-dark-border hover:border-lime/55 transition-all"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-lime-dim text-lime flex items-center justify-center shrink-0 mt-0.5">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-display font-bold text-dark-text group-hover:text-lime transition-colors">
                {isRegister ? 'Trainer Sign Up' : 'Trainer Portal Login'}
              </p>
              <p className="text-xs text-dark-muted mt-0.5 leading-snug">
                {isRegister
                  ? 'Create a coach workspace to manage clients, tasks & diet charts.'
                  : 'Sign in as a Personal Trainer to open your Command Center.'}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-dark-muted group-hover:text-lime group-hover:translate-x-1 transition-all shrink-0 mt-1" />
        </Link>

        <Link
          to={isRegister ? '/client/register' : '/client/login'}
          className="group flex items-start justify-between gap-3 p-4 rounded-xl bg-dark-secondary border border-dark-border hover:border-accent-cyan/55 transition-all"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-cyanDim text-accent-cyan flex items-center justify-center shrink-0 mt-0.5">
              {isRegister ? <Ticket className="w-5 h-5" /> : <Dumbbell className="w-5 h-5" />}
            </div>
            <div>
              <p className="text-sm font-display font-bold text-dark-text group-hover:text-accent-cyan transition-colors">
                {isRegister ? 'Client Sign Up (Invite Only)' : 'Client Portal Login'}
              </p>
              <p className="text-xs text-dark-muted mt-0.5 leading-snug">
                {isRegister
                  ? 'Join using a valid invitation link or token issued by your coach.'
                  : 'Sign in as a Client to log daily tasks, nutrition & calculators.'}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-dark-muted group-hover:text-accent-cyan group-hover:translate-x-1 transition-all shrink-0 mt-1" />
        </Link>
      </div>

      <div className="mt-6 pt-4 border-t border-dark-border text-center text-xs text-dark-muted">
        {isRegister ? (
          <>
            Already have an account?{' '}
            <Link to="/login" className="text-lime font-bold hover:underline">
              Choose Login Portal
            </Link>
          </>
        ) : (
          <>
            New to TrainersHelp?{' '}
            <Link to="/register" className="text-lime font-bold hover:underline">
              Choose Sign Up Portal
            </Link>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
