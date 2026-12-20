import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { DataTable } from '../../components/common/DataTable';
import { EmptyState } from '../../components/common/EmptyState';
import { PageHeader } from '../../components/common/PageHeader';
import { SkeletonCard } from '../../components/common/Skeleton';
import { StatMetric } from '../../components/common/StatMetric';
import { AlertBanner } from '../../components/common/AlertBanner';
import { MiniSparkline } from '../../components/charts/MiniSparkline';
import { InviteModal } from '../../components/clients/InviteModal';
import { trainerApi } from '../../api/trainerApi';
import { useTheme } from '../../context/ThemeContext';
import { resolveAssetUrl } from '../../utils/formatters';
import {
  Users,
  AlertTriangle,
  TrendingUp,
  UserPlus,
  ArrowRight,
  Clock,
  ChevronRight,
  UtensilsCrossed,
} from 'lucide-react';

export function TrainerDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const navigate = useNavigate();
  const { palette } = useTheme();

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await trainerApi.getDashboard();
      if (res.success && res.data) {
        setDashboardData(res.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      setError('Could not load dashboard metrics. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const clients = dashboardData?.clients || [];
  const attentionClients = clients.filter((c) => (c.weeklyConsistency ?? 0) < 60);

  const columns = [
    {
      key: 'athlete',
      header: 'Athlete',
      render: (client) => (
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <img
              src={
                resolveAssetUrl(client.avatarUrl) ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120'
              }
              alt={client.fullName}
              className="w-10 h-10 rounded-xl object-cover border border-dark-border"
            />
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-dark-surface ${
                client.status === 'ACTIVE' ? 'bg-lime' : 'bg-dark-muted'
              }`}
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-dark-text truncate">{client.fullName}</p>
            <p className="text-xs text-dark-muted truncate max-w-[220px]">{client.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (client) => {
        const isStruggling = (client.weeklyConsistency ?? 0) < 60;
        return (
          <div className="flex items-center gap-1.5">
            <Badge variant={client.status === 'ACTIVE' ? 'lime' : 'muted'} size="sm" dot>
              {client.status}
            </Badge>
            {isStruggling && (
              <Badge variant="orange" size="sm">
                Attention
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: 'activity',
      header: '7-Day Trend',
      render: (client) => (
        <MiniSparkline
          data={client.sparklineData}
          color={(client.weeklyConsistency ?? 0) < 60 ? palette.warning : palette.accent}
          height={38}
        />
      ),
    },
    {
      key: 'lastActive',
      header: 'Last Active',
      render: (client) => (
        <span className="inline-flex items-center gap-1.5 text-xs text-dark-muted whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 text-lime/80 shrink-0" />
          {client.lastActive || 'Active recently'}
        </span>
      ),
    },
    {
      key: 'weeklyConsistency',
      header: 'Consistency',
      align: 'right',
      render: (client) => {
        const isStruggling = (client.weeklyConsistency ?? 0) < 60;
        return (
          <span
            className={`text-base font-display font-bold tabular-nums ${
              isStruggling ? 'text-accent-orange' : 'text-lime'
            }`}
          >
            {client.weeklyConsistency}%
          </span>
        );
      },
    },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: () => <ChevronRight className="w-4 h-4 text-dark-muted inline-block" />,
    },
  ];

  const renderMobileClient = (client) => {
    const isStruggling = (client.weeklyConsistency ?? 0) < 60;
    return (
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={
                resolveAssetUrl(client.avatarUrl) ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120'
              }
              alt={client.fullName}
              className="w-10 h-10 rounded-xl object-cover border border-dark-border shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-dark-text truncate">{client.fullName}</p>
                {isStruggling && <Badge variant="orange" size="sm">Attention</Badge>}
              </div>
              <p className="text-xs text-dark-muted truncate">{client.email}</p>
            </div>
          </div>
          <span
            className={`text-lg font-display font-bold tabular-nums shrink-0 ${
              isStruggling ? 'text-accent-orange' : 'text-lime'
            }`}
          >
            {client.weeklyConsistency}%
          </span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-dark-border">
          <MiniSparkline
            data={client.sparklineData}
            color={isStruggling ? palette.warning : palette.accent}
            height={34}
          />
          <span className="text-[11px] text-dark-muted flex items-center gap-1">
            <Clock className="w-3 h-3 text-lime" />
            {client.lastActive || 'Active recently'}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-7 animate-fade-in">
      <PageHeader
        eyebrow="Trainer Command Center"
        title="Coach Overview"
        subtitle="Track squad adherence, spot clients needing attention below 60%, and manage daily plans."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={UtensilsCrossed}
              onClick={() => navigate('/trainer/diet-manager')}
            >
              Diet Manager
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={UserPlus}
              onClick={() => setIsInviteOpen(true)}
            >
              Invite Client
            </Button>
          </>
        }
      />

      {error && <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />}

      {/* KPI Metrics Row */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatMetric
            label="Active Clients"
            value={dashboardData?.totalActiveClients ?? 0}
            subtext="Connected to your coaching roster"
            icon={Users}
            accentColor="lime"
            onClick={() => navigate('/trainer/clients')}
          />
          <StatMetric
            label="Needs Attention (<60%)"
            value={dashboardData?.clientsNeedingAttention ?? 0}
            subtext={
              (dashboardData?.clientsNeedingAttention ?? 0) > 0
                ? 'Below 60% 7-day consistency threshold'
                : 'All active clients above 60%'
            }
            delta={(dashboardData?.clientsNeedingAttention ?? 0) > 0 ? 'Action needed' : 'Healthy'}
            deltaTone={(dashboardData?.clientsNeedingAttention ?? 0) > 0 ? 'warning' : 'positive'}
            icon={AlertTriangle}
            accentColor="orange"
            onClick={() => navigate('/trainer/clients')}
          />
          <StatMetric
            label="Average Consistency"
            value={`${dashboardData?.averageConsistency ?? 0}%`}
            subtext="Completed vs due tasks (past 7 days)"
            icon={TrendingUp}
            accentColor="purple"
          />
        </div>
      )}

      {/* Attention Queue Highlight (when flagged clients exist) */}
      {!isLoading && attentionClients.length > 0 && (
        <div className="bg-dark-surface border border-accent-orange/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-accent-orangeDim text-accent-orange flex items-center justify-center shrink-0">
              <AlertTriangle size={18} />
            </div>
            <div>
              <p className="text-sm font-bold text-dark-text">
                {attentionClients.length}{' '}
                {attentionClients.length === 1 ? 'client needs' : 'clients need'} check-in
              </p>
              <p className="text-xs text-dark-muted">
                Weekly task consistency is currently below 60%. Jump directly to review their tasks:
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {attentionClients.slice(0, 3).map((c) => (
              <Button
                key={c.id}
                variant="secondary"
                size="xs"
                onClick={() => navigate(`/trainer/clients/${c.id}`)}
              >
                {c.fullName} ({c.weeklyConsistency}%)
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Client Roster Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base sm:text-lg font-display font-bold text-dark-text">
              Active Client Roster
            </h2>
            <Badge variant="muted" size="sm">
              {clients.length} Connected
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/trainer/clients')}
            icon={ArrowRight}
            iconPosition="right"
            className="text-lime hover:text-lime-hover"
          >
            Full Directory
          </Button>
        </div>

        <DataTable
          columns={columns}
          data={clients}
          loading={isLoading}
          skeletonRows={4}
          onRowClick={(client) => navigate(`/trainer/clients/${client.id}`)}
          mobileRenderer={renderMobileClient}
          emptyState={
            <EmptyState
              icon={Users}
              title="No Clients Connected Yet"
              description="Generate a private invitation link and share it with your first athlete to start tracking habits and nutrition."
              action={
                <Button variant="primary" size="sm" icon={UserPlus} onClick={() => setIsInviteOpen(true)}>
                  Generate Client Invitation
                </Button>
              }
            />
          }
        />
      </div>

      <InviteModal isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} />
    </div>
  );
}
