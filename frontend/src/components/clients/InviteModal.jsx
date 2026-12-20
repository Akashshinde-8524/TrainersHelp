import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { AlertBanner } from '../common/AlertBanner';
import { trainerApi } from '../../api/trainerApi';
import { Copy, Check, Send, Sparkles } from 'lucide-react';

export function InviteModal({ isOpen, onClose }) {
  const [clientEmail, setClientEmail] = useState('');
  const [invitation, setInvitation] = useState(null);
  const [invitationsList, setInvitationsList] = useState([]);
  const [copiedId, setCopiedId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadInvitations();
    } else {
      setInvitation(null);
      setClientEmail('');
      setCopiedId(null);
      setError('');
    }
  }, [isOpen]);

  const loadInvitations = async () => {
    try {
      const res = await trainerApi.getInvitations();
      if (res.success && res.data) {
        setInvitationsList(res.data);
      }
    } catch (err) {
      console.error('Failed to load invitations:', err);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await trainerApi.createInvite({ clientEmail: clientEmail.trim() || null });
      if (res.success && res.data) {
        setInvitation(res.data);
        loadInvitations();
      }
    } catch (err) {
      setError(err.message || 'Failed to create invitation link');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (url, key = 'primary') => {
    navigator.clipboard.writeText(url);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Invite New Client"
      subtitle="Generate a secure private onboarding link tied to your trainer account."
      maxWidth="max-w-lg"
    >
      <div className="space-y-5">
        {error && <AlertBanner variant="error" message={error} />}

        <form onSubmit={handleGenerate} className="space-y-4">
          <Input
            label="Client Email (Optional)"
            placeholder="client@example.com"
            type="email"
            helperText="Leave empty to create a general-use invite link valid for 30 days."
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={isLoading}
            icon={Send}
          >
            Generate Invitation Link
          </Button>
        </form>

        {invitation && (
          <div className="p-4 rounded-xl bg-dark-secondary border border-lime/35 space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-lime flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Invitation Link Ready
              </span>
              <Badge variant="lime" size="sm">Valid 30 Days</Badge>
            </div>

            <div className="flex items-center gap-2 bg-dark-input p-2 rounded-xl border border-dark-border">
              <input
                type="text"
                readOnly
                value={invitation.inviteUrl}
                className="bg-transparent text-xs text-dark-text flex-1 outline-none font-mono truncate px-1.5"
              />
              <Button
                size="xs"
                variant={copiedId === 'primary' ? 'secondary' : 'primary'}
                onClick={() => handleCopy(invitation.inviteUrl, 'primary')}
                icon={copiedId === 'primary' ? Check : Copy}
              >
                {copiedId === 'primary' ? 'Copied' : 'Copy'}
              </Button>
            </div>
          </div>
        )}

        {invitationsList.length > 0 && (
          <div className="pt-4 border-t border-dark-border space-y-2.5">
            <h4 className="text-[11px] font-semibold text-dark-muted uppercase tracking-wider">
              Recent Invitations ({invitationsList.length})
            </h4>
            <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
              {invitationsList.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-dark-secondary border border-dark-border text-xs"
                >
                  <div className="overflow-hidden pr-2">
                    <p className="font-mono text-dark-text text-[11px] font-semibold truncate">
                      {inv.inviteToken}
                    </p>
                    <p className="text-[10px] text-dark-muted truncate">
                      {inv.clientEmail || 'Open invite link'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge
                      variant={
                        inv.status === 'ACCEPTED'
                          ? 'lime'
                          : inv.isExpired
                          ? 'danger'
                          : 'orange'
                      }
                      size="sm"
                    >
                      {inv.status}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => handleCopy(inv.inviteUrl, inv.id)}
                      className="p-1.5 rounded-lg text-dark-muted hover:text-dark-text hover:bg-dark-tint transition-colors"
                      title="Copy invite link"
                    >
                      {copiedId === inv.id ? <Check className="w-3.5 h-3.5 text-lime" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
