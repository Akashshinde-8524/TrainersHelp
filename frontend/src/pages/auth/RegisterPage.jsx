import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { AlertBanner } from '../../components/common/AlertBanner';
import { authApi } from '../../api/authApi';
import { resolveAssetUrl } from '../../utils/formatters';
import {
  User,
  Mail,
  Lock,
  ShieldCheck,
  Ticket,
  Eye,
  EyeOff,
  Users,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';

/**
 * Strictly separated registration page:
 * - /trainer/register -> Creates a TRAINER account only (no role switcher)
 * - /client/register  -> Requires a valid Trainer Invitation Token (invite-only onboarding)
 */
export function RegisterPage({ portal = 'TRAINER' }) {
  const [searchParams] = useSearchParams();
  const inviteParam = searchParams.get('invite') || '';
  const isClientPortal = portal === 'CLIENT';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [inviteToken, setInviteToken] = useState(inviteParam);
  const [specializations, setSpecializations] = useState('');
  const [inviteInfo, setInviteInfo] = useState(null);
  const [inviteState, setInviteState] = useState('idle'); // 'idle' | 'checking' | 'valid' | 'invalid'
  const [inviteErrorMsg, setInviteErrorMsg] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  // Keep query param invite synchronized if URL updates
  useEffect(() => {
    if (isClientPortal && inviteParam && inviteParam !== inviteToken) {
      setInviteToken(inviteParam);
    }
  }, [inviteParam, isClientPortal]);

  // Live validation of coach invitation token on Client registration
  useEffect(() => {
    if (!isClientPortal) return undefined;

    const trimmed = inviteToken.trim();
    if (!trimmed) {
      setInviteInfo(null);
      setInviteState('idle');
      setInviteErrorMsg('');
      return undefined;
    }

    if (trimmed.length < 4) {
      setInviteInfo(null);
      setInviteState('invalid');
      setInviteErrorMsg('Enter the complete invitation token provided by your trainer.');
      return undefined;
    }

    let cancelled = false;
    setInviteState('checking');
    setInviteErrorMsg('');

    const timer = setTimeout(() => {
      authApi
        .validateInvite(trimmed)
        .then((res) => {
          if (cancelled) return;
          if (res.success && res.data?.valid) {
            setInviteInfo(res.data);
            setInviteState('valid');
            setInviteErrorMsg('');
          } else {
            setInviteInfo(null);
            setInviteState('invalid');
            setInviteErrorMsg(res.data?.message || 'Invalid or expired invitation token.');
          }
        })
        .catch(() => {
          if (cancelled) return;
          setInviteInfo(null);
          setInviteState('invalid');
          setInviteErrorMsg('Could not verify invitation token. Please double-check and try again.');
        });
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [inviteToken, isClientPortal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isClientPortal) {
      if (!inviteToken.trim()) {
        setError('Client registration is invite-only. Please enter a valid invitation token from your trainer.');
        return;
      }
      if (inviteState === 'invalid') {
        setError(inviteErrorMsg || 'Your invitation token is invalid or expired.');
        return;
      }
    }

    setIsLoading(true);
    try {
      const payload = {
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role: portal,
        inviteToken: isClientPortal ? inviteToken.trim() : null,
        specializations: !isClientPortal ? specializations.trim() : null,
      };

      const authData = await register(payload);
      if (authData.role === 'TRAINER') {
        navigate('/trainer/dashboard');
      } else {
        navigate('/client/dashboard');
      }
    } catch (err) {
      setError(err?.message || 'Registration failed. Please verify your information.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title={isClientPortal ? 'Client Sign Up (Invite Only)' : 'Create Trainer Account'}
      subtitle={
        isClientPortal
          ? 'Enter your trainer invitation token to unlock your personalized client workspace'
          : 'Set up your personal trainer cockpit to invite clients and manage training & diet plans'
      }
    >
      {/* Dedicated Portal Badge */}
      <div className="mb-5 flex items-center justify-between gap-2 pb-4 border-b border-dark-border">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
            isClientPortal
              ? 'bg-accent-cyanDim text-accent-cyan border-accent-cyan/30'
              : 'bg-lime-dim text-lime border-lime/30'
          }`}
        >
          {isClientPortal ? (
            <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{isClientPortal ? 'Invite-Only Client Signup' : 'Trainer Onboarding'}</span>
        </span>
      </div>

      {error && <AlertBanner variant="error" message={error} className="mb-5" />}

      {/* Invite-Only Helper & Status Banner on Client Sign Up */}
      {isClientPortal && inviteState === 'idle' && (
        <div className="mb-4 p-3.5 rounded-xl bg-dark-secondary border border-dark-border flex items-start gap-2.5 text-xs text-dark-muted">
          <Ticket className="w-4 h-4 text-accent-cyan shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-dark-text">Coach Invitation Required</p>
            <p className="mt-0.5 leading-snug">
              To keep coaching workspaces protected, clients join exclusively using an invitation link
              or token shared by their personal trainer.
            </p>
          </div>
        </div>
      )}

      {isClientPortal && inviteState === 'valid' && inviteInfo && (
        <div className="mb-4 p-3 rounded-xl bg-lime-dim border border-lime/35 flex items-center gap-3">
          <img
            src={resolveAssetUrl(inviteInfo.trainerAvatar) || 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=100'}
            alt="Trainer"
            className="w-9 h-9 rounded-full object-cover border border-lime/40 shrink-0"
          />
          <div className="text-xs min-w-0">
            <span className="text-lime font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              Coach Invitation Verified
            </span>
            <span className="text-dark-muted block truncate">
              Connecting with Coach {inviteInfo.trainerName}
              {inviteInfo.clientEmail ? ` · For ${inviteInfo.clientEmail}` : ''}
            </span>
          </div>
        </div>
      )}

      {isClientPortal && inviteState === 'invalid' && inviteErrorMsg && (
        <div className="mb-4 p-3 rounded-xl bg-accent-coralDim border border-accent-coral/35 flex items-start gap-2.5 text-xs text-accent-coral">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{inviteErrorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {isClientPortal && (
          <Input
            label="Trainer Invitation Token (Required)"
            type="text"
            placeholder="e.g. INV-XXXXXXXXXXXX"
            icon={Ticket}
            value={inviteToken}
            onChange={(e) => setInviteToken(e.target.value)}
            required
            rightElement={
              inviteState === 'checking' ? (
                <Loader2 className="w-4 h-4 text-lime animate-spin" />
              ) : inviteState === 'valid' ? (
                <CheckCircle2 className="w-4 h-4 text-lime" />
              ) : null
            }
          />
        )}

        <Input
          label="Full Name"
          type="text"
          placeholder={isClientPortal ? 'e.g. Alex Morgan' : 'e.g. Coach James Carter'}
          icon={User}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          autoComplete="name"
          required
        />

        <Input
          label="Email Address"
          type="email"
          placeholder={isClientPortal ? 'athlete@example.com' : 'coach@example.com'}
          icon={Mail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          helperText={
            isClientPortal && inviteInfo?.clientEmail
              ? `Enter the exact invited email address (${inviteInfo.clientEmail}).`
              : undefined
          }
          autoComplete="email"
          required
        />

        <Input
          label="Password (min 6 characters)"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          icon={Lock}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
          minLength={6}
          maxLength={72}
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

        {!isClientPortal && (
          <Input
            label="Coaching Specializations"
            type="text"
            placeholder="e.g. Weight Loss, Strength, HIIT"
            icon={ShieldCheck}
            value={specializations}
            onChange={(e) => setSpecializations(e.target.value)}
          />
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full mt-3"
          isLoading={isLoading}
          disabled={isClientPortal && inviteState === 'invalid'}
        >
          {isClientPortal ? 'Complete Client Sign Up' : 'Register as Trainer'}
        </Button>
      </form>

      <div className="mt-6 text-center text-xs text-dark-muted">
        Already have a {isClientPortal ? 'client' : 'trainer'} account?{' '}
        <Link
          to={isClientPortal ? '/client/login' : '/trainer/login'}
          className="text-lime font-bold hover:underline"
        >
          {isClientPortal ? 'Client Sign In' : 'Trainer Sign In'}
        </Link>
      </div>
    </AuthLayout>
  );
}
