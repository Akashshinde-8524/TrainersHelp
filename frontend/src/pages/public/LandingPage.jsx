import React, { useState } from 'react';
import { MarketingNavbar } from '../../components/marketing/MarketingNavbar';
import { MarketingHero } from '../../components/marketing/MarketingHero';
import { ProductShowcase } from '../../components/marketing/ProductShowcase';
import { WorkflowAndFaq } from '../../components/marketing/WorkflowAndFaq';
import { ContactModal } from '../../components/marketing/ContactModal';

/**
 * Public marketing homepage introducing TrainersHelp to trainers and prospective clients,
 * with strictly separated onboarding portals and an inline Contact / Portfolio popup.
 */
export function LandingPage() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-brand-ink flex flex-col">
      <MarketingNavbar onOpenContact={() => setContactOpen(true)} />
      <main className="flex-1">
        <MarketingHero />
        <ProductShowcase />
        <WorkflowAndFaq onOpenContact={() => setContactOpen(true)} />
      </main>
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}

export default LandingPage;
