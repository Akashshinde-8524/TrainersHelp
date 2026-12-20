import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { PageHeader } from '../../components/common/PageHeader';
import { AlertBanner } from '../../components/common/AlertBanner';
import { ImageUploader } from '../../components/common/ImageUploader';
import { clientApi } from '../../api/clientApi';
import { authApi } from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';
import { resolveAssetUrl } from '../../utils/formatters';
import {
  User,
  Phone,
  Mail,
  Award,
  Calendar,
  Save,
  Dumbbell,
  ShieldCheck,
  Compass,
} from 'lucide-react';

export function ClientProfilePage() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [phone, setPhone] = useState('');
  const [fitnessGoal, setFitnessGoal] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [coach, setCoach] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const [userRes, dashRes] = await Promise.all([
        authApi.getMe(),
        clientApi.getDashboard(),
      ]);

      if (userRes.success && userRes.data) {
        const u = userRes.data;
        setFullName(u.fullName || '');
        setAvatarUrl(u.avatarUrl || '');
        setPhone(u.phone || '');
        setFitnessGoal(u.fitnessGoal || 'Build consistency & muscle');
        if (u.dateOfBirth) {
          setDateOfBirth(u.dateOfBirth);
        }
      }

      if (dashRes.success && dashRes.data) {
        setCoach({
          id: dashRes.data.trainerId,
          name: dashRes.data.trainerName,
          email: dashRes.data.trainerEmail,
          avatar: dashRes.data.trainerAvatar,
          bio: dashRes.data.trainerBio,
        });
      }
    } catch (err) {
      console.error('Failed to load client profile:', err);
      setError('Could not load your profile details.');
    }
  };

  const handleAvatarChange = (newUrl) => {
    setAvatarUrl(newUrl);
    updateUser({ avatarUrl: newUrl });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSaveSuccess(false);

    try {
      const res = await clientApi.updateProfile({
        fullName: fullName.trim(),
        avatarUrl,
        phone: phone.trim(),
        fitnessGoal: fitnessGoal.trim(),
        dateOfBirth: dateOfBirth || null,
      });

      if (res.success) {
        setSaveSuccess(true);
        updateUser({ fullName: fullName.trim(), avatarUrl });
        setTimeout(() => setSaveSuccess(false), 3500);
      }
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        eyebrow="Account Settings"
        title="Athlete Profile"
        subtitle="Manage your personal information, fitness goals, and view your connected personal coach."
      />

      {error && <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />}
      {saveSuccess && (
        <AlertBanner variant="success" message="Profile details updated successfully." />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        {/* Left 2 Cols: Editable Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSave} className="space-y-5">
            <Card className="space-y-5">
              <h3 className="text-sm font-display font-bold text-dark-text uppercase tracking-wider flex items-center gap-2">
                <User className="w-4 h-4 text-lime" /> Personal Information &amp; Photo
              </h3>

              <div className="p-4 rounded-xl bg-dark-secondary border border-dark-border">
                <ImageUploader
                  value={avatarUrl}
                  onChange={handleAvatarChange}
                  label="Profile Picture"
                  shape="rounded"
                  size="md"
                />
              </div>

              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Email Address"
                  value={user?.email || ''}
                  disabled
                  icon={Mail}
                  className="opacity-60 cursor-not-allowed"
                />
                <Input
                  label="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  icon={Phone}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Date of Birth"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  icon={Calendar}
                  helperText="Used as default age in fitness calculators"
                />
                <Input
                  label="Fitness & Habit Goal"
                  value={fitnessGoal}
                  onChange={(e) => setFitnessGoal(e.target.value)}
                  placeholder="e.g. 80% weekly consistency & strength"
                  icon={Award}
                />
              </div>
            </Card>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
              isLoading={isLoading}
              icon={Save}
            >
              Save Profile Changes
            </Button>
          </form>
        </div>

        {/* Right Col: Connected Coach */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-dark-muted uppercase tracking-wider">
            Your Assigned Personal Coach
          </h3>

          {coach?.name ? (
            <Card className="space-y-5">
              <div className="flex flex-col items-center text-center">
                <img
                  src={
                    resolveAssetUrl(coach.avatar) ||
                    'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=200'
                  }
                  alt={coach.name}
                  className="w-20 h-20 rounded-2xl object-cover border border-lime/45 mb-3"
                />
                <h3 className="text-lg font-display font-bold text-dark-text">{coach.name}</h3>
                <span className="text-xs font-semibold text-lime mt-0.5">Assigned Coach</span>
                <span className="text-xs text-dark-muted truncate mt-0.5">{coach.email}</span>
              </div>

              {coach.bio && (
                <div className="pt-3 border-t border-dark-border">
                  <h4 className="text-[11px] font-semibold text-dark-muted uppercase tracking-wider mb-1">
                    Coach Bio
                  </h4>
                  <p className="text-xs text-dark-muted leading-relaxed">{coach.bio}</p>
                </div>
              )}

              <div className="pt-3 border-t border-dark-border space-y-2 text-xs text-dark-muted">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-lime shrink-0" />
                  <span>Private 1-on-1 coaching link</span>
                </div>
                <div className="flex items-center gap-2">
                  <Dumbbell className="w-4 h-4 text-lime shrink-0" />
                  <span>Custom habits, tasks &amp; nutrition plan</span>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                icon={Compass}
                className="w-full"
                onClick={() => navigate('/client/trainers')}
              >
                Browse All Coaches
              </Button>
            </Card>
          ) : (
            <Card className="text-center text-xs text-dark-muted space-y-3">
              <p>
                You are not currently connected to a trainer. Explore coach directories to browse specialties and plans.
              </p>
              <Button
                variant="primary"
                size="sm"
                icon={Compass}
                className="w-full"
                onClick={() => navigate('/client/trainers')}
              >
                Find Coaches
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
