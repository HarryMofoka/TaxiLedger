import React, { useState } from 'react';
import { ContributionDetailsModal } from '../components/contributions/ContributionDetailsModal';
import { AssociationActivity } from '../components/dashboard/AssociationActivity';
import { AssociationOverview } from '../components/dashboard/AssociationOverview';
import { CollectionSummary } from '../components/dashboard/CollectionSummary';
import { ContributionChart } from '../components/dashboard/ContributionChart';
import { RecentContributions } from '../components/dashboard/RecentContributions';
import { RecordContribution } from '../components/dashboard/RecordContribution';
import { Contribution } from '../types/ledger';

export const DashboardPage: React.FC = () => {
  const [selectedContribution, setSelectedContribution] = useState<Contribution | null>(null);

  return (
    <div className="space-y-4">
      {/* Row 1: Association Overview KPI Strip */}
      <AssociationOverview />

      {/* Row 2: Central Contribution Chart (Left 8 cols) + Record Contribution Panel (Right 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 min-w-0">
          <ContributionChart />
        </div>
        <div className="lg:col-span-4 min-w-0">
          <RecordContribution />
        </div>
      </div>

      {/* Row 3: Three Information Cards Below (matches reference layout) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        <AssociationActivity />
        <RecentContributions onSelectContribution={setSelectedContribution} />
        <div className="md:col-span-2 lg:col-span-1">
          <CollectionSummary />
        </div>
      </div>

      <ContributionDetailsModal
        contribution={selectedContribution}
        onClose={() => setSelectedContribution(null)}
      />
    </div>
  );
};
