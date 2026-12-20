import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { DataTable } from '../../components/common/DataTable';
import { EmptyState } from '../../components/common/EmptyState';
import { Input } from '../../components/common/Input';
import { PageHeader } from '../../components/common/PageHeader';
import { Tabs } from '../../components/common/Tabs';
import { AlertBanner } from '../../components/common/AlertBanner';
import { MiniSparkline } from '../../components/charts/MiniSparkline';
import { InviteModal } from '../../components/clients/InviteModal';
import { trainerApi } from '../../api/trainerApi';
import { useTheme } from '../../context/ThemeContext';
import { resolveAssetUrl } from '../../utils/formatters';
import {
  Users,
  Search,
  UserPlus,
  Clock,
  ChevronRight,
  LayoutGrid,
  List,
} from 'lucide-react';

export function ClientManagement() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState('table');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const navigate = useNavigate();
  const { palette } = useTheme();

  useEffect(() => {
    loadClients();
  }, [search]);

  const loadClients = async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await trainerApi.getClients(search);
      if (res.success && res.data) {
        setClients(res.data);
      }
    } catch (err) {
      console.error('Failed to load clients:', err);
      setError('Failed to load client directory.');
    } finally {
      setIsLoading(false);
    }
  };

  const activeCount = clients.filter((c) => c.status === 'ACTIVE').length;
  const attentionCount = clients.filter((c) => (c.weeklyConsistency ?? 0) < 60).length;

  const filteredClients = clients.filter((c) => {
    if (filter === 'ACTIVE') return c.status === 'ACTIVE';
    if (filter === 'ATTENTION') return (c.weeklyConsistency ?? 0) < 60;
    return true;
  });

  const filterTabs = [
    { id: 'ALL', label: 'All', count: clients.length },
    { id: 'ACTIVE', label: 'Active', count: activeCount },
    { id: 'ATTENTION', label: 'Needs Attention', count: attentionCount },
  ];

  const columns = [
    {
      key: 'client',
      header: 'Client',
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
              <Badge variant="orange" size="sm">Needs Attention</Badge>
            )}
          </div>
        );
      },
    },
    {
      key: 'sparkline',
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
          <Clock className="w-3.5 h-3.5 text-lime/80" />
          {client.lastActive || 'Active recently'}
        </span>
      ),
    },
    {
      key: 'consistency',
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
      key: 'chevron',
      header: '',
      align: 'right',
      render: () => <ChevronRight className="w-4 h-4 text-dark-muted inline-block" />,
    },
  ];

  const renderMobileCard = (client) => {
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
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="text-sm font-semibold text-dark-text truncate">{client.fullName}</p>
                <Badge variant={client.status === 'ACTIVE' ? 'lime' : 'muted'} size="sm">
                  {client.status}
                </Badge>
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
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        eyebrow="Directory"
        title="Client Management"
        subtitle="Filter clients by adherence status, monitor 7-day trends, and manage invitations."
        actions={
          <Button variant="primary" size="sm" icon={UserPlus} onClick={() => setIsInviteOpen(true)}>
            Invite Client
          </Button>
        }
      />

      {error && <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />}

      {/* Search, Filter Tabs, and View Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="w-full lg:max-w-sm">
          <Input
            placeholder="Search clients by name or email..."
            icon={Search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Tabs items={filterTabs} activeTab={filter} onChange={setFilter} size="sm" />

          <div className="hidden md:inline-flex items-center p-1 rounded-xl bg-dark-secondary border border-dark-border">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'table'
                  ? 'bg-dark-elevated text-lime'
                  : 'text-dark-muted hover:text-dark-text'
              }`}
            >
              <List size={16} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-label="Card grid view"
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'cards'
                  ? 'bg-dark-elevated text-lime'
                  : 'text-dark-muted hover:text-dark-text'
              }`}
            >
              <LayoutGrid size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Directory Content */}
      {viewMode === 'table' ? (
        <DataTable
          columns={columns}
          data={filteredClients}
          loading={isLoading}
          skeletonRows={5}
          onRowClick={(client) => navigate(`/trainer/clients/${client.id}`)}
          mobileRenderer={renderMobileCard}
          emptyState={
            <EmptyState
              icon={Users}
              title="No Clients Found"
              description={
                search
                  ? 'No clients match your search query.'
                  : filter === 'ATTENTION'
                  ? 'No clients currently require attention below 60% consistency.'
                  : 'You have not connected any clients yet.'
              }
              action={
                <Button variant="outline" size="sm" icon={UserPlus} onClick={() => setIsInviteOpen(true)}>
                  Invite a New Client
                </Button>
              }
            />
          }
        />
      ) : isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 bg-dark-surface border border-dark-border rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredClients.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Clients Found"
          description={search ? 'No clients match your search query.' : 'No matching clients in this filter.'}
          action={
            <Button variant="outline" size="sm" icon={UserPlus} onClick={() => setIsInviteOpen(true)}>
              Invite a New Client
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredClients.map((client) => {
            const isStruggling = (client.weeklyConsistency ?? 0) < 60;
            return (
              <Card
                key={client.id}
                hoverEffect
                onClick={() => navigate(`/trainer/clients/${client.id}`)}
                className="flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={
                        resolveAssetUrl(client.avatarUrl) ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120'
                      }
                      alt={client.fullName}
                      className="w-12 h-12 rounded-xl object-cover border border-dark-border shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-dark-text truncate">{client.fullName}</h3>
                        <Badge variant={client.status === 'ACTIVE' ? 'lime' : 'muted'} size="sm">
                          {client.status}
                        </Badge>
                        {isStruggling && <Badge variant="orange" size="sm">Attention</Badge>}
                      </div>
                      <p className="text-xs text-dark-muted truncate mt-0.5">{client.email}</p>
                    </div>
                  </div>
                  <span
                    className={`text-xl font-display font-bold tabular-nums shrink-0 ${
                      isStruggling ? 'text-accent-orange' : 'text-lime'
                    }`}
                  >
                    {client.weeklyConsistency}%
                  </span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-dark-border">
                  <MiniSparkline
                    data={client.sparklineData}
                    color={isStruggling ? palette.warning : palette.accent}
                    height={36}
                  />
                  <span className="text-xs text-dark-muted flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-lime" />
                    {client.lastActive || 'Active recently'}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <InviteModal isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} />
    </div>
  );
}
