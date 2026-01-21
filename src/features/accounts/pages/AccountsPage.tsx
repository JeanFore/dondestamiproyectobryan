import { useMemo, useState, useEffect } from 'react';
import { Wallet, PiggyBank, TrendingUp, History, Plus } from 'lucide-react';
import { AccountStatCard } from '@/features/accounts/components/AccountStatCard';
import { AccountCard } from '@/features/accounts/components/AccountCard';
import { AccountFormModal } from '@/features/accounts/components/AccountFormModal';
import { AccountBalancesTable } from '@/features/accounts/components/AccountBalancesTable';
import { DepositForm } from '@/features/accounts/components/DepositForm';
import { DepositsTable } from '@/features/accounts/components/DepositsTable';
import { AccountHistoryTimeline } from '@/features/accounts/components/AccountHistoryTimeline';
import { PerformanceHighlights } from '@/features/accounts/components/PerformanceHighlights';
import { useAccountDirectory } from '@/features/accounts/hooks/useAccountDirectory';
import { useAccountBalances } from '@/features/accounts/hooks/useAccountBalances';
import { useAccountDeposits } from '@/features/accounts/hooks/useAccountDeposits';
import { useAccountPerformance } from '@/features/accounts/hooks/useAccountPerformance';
import {
  createDeposit,
  createAccount,
  updateAccount,
  type CreateAccountPayload,
  type UpdateAccountPayload,
} from '@/features/accounts/services/accounts.api';
import { formatCurrency, formatPercent } from '@/features/portfolio/utils/formatting';
import type { Account } from '@/features/accounts/services/accounts.api';
import { useLoader } from '@/context/LoaderContext';

const tabs = [
  { id: 'overview', label: 'Listado de cuentas' },
  { id: 'balances', label: 'Balances' },
  { id: 'deposits', label: 'Depósitos' },
  { id: 'history', label: 'Historiales' },
  { id: 'reports', label: 'Informes & rendimiento' },
];

export default function AccountsPage() {
  const { startLoading, stopLoading } = useLoader();
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [selectedAccount, setSelectedAccount] = useState<string | ''>('');

  const {
    accounts,
    loading: accountsLoading,
    error: accountsError,
    refresh: refreshAccounts,
  } = useAccountDirectory();

  const {
    balances,
    loading: balancesLoading,
    error: balancesError,
    refresh: refreshBalances,
  } = useAccountBalances({
    ibAccount: selectedAccount || undefined,
    autoRefreshMs: 60_000,
  });

  const {
    deposits,
    loading: depositsLoading,
    error: depositsError,
    refresh: refreshDeposits,
  } = useAccountDeposits(selectedAccount ? { ibAccount: selectedAccount } : undefined);

  const performance = useAccountPerformance({ accounts, balances, deposits });

  const [creatingDeposit, setCreatingDeposit] = useState(false);

  // Account Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  // Loading Effect
  useEffect(() => {
    const isLoading = accountsLoading || balancesLoading || depositsLoading || modalLoading;
    if (isLoading) {
      startLoading('accounts-page');
    } else {
      stopLoading('accounts-page');
    }
    return () => stopLoading('accounts-page');
  }, [accountsLoading, balancesLoading, depositsLoading, modalLoading, startLoading, stopLoading]);

  const totals = useMemo(
    () => ({
      totalBalance: formatCurrency(performance.totalCurrentBalance),
      totalDeposits: formatCurrency(performance.totalDeposits),
      roi: formatPercent(performance.roi),
    }),
    [performance],
  );

  const handleCreateDeposit = async (payload: Parameters<typeof createDeposit>[0]) => {
    setCreatingDeposit(true);
    try {
      await createDeposit(payload);
      await Promise.all([refreshDeposits(), refreshBalances()]);
    } finally {
      setCreatingDeposit(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingAccount(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (account: Account) => {
    setEditingAccount(account);
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (payload: CreateAccountPayload | UpdateAccountPayload) => {
    setModalLoading(true);
    try {
      if (editingAccount) {
        await updateAccount(editingAccount.ibAccount, payload as UpdateAccountPayload);
      } else {
        await createAccount(payload as CreateAccountPayload);
      }
      await refreshAccounts();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to save account:', error);
      // Ideally show a toast or error message here
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-muted-foreground">
            Accounts
          </p>
          <h1 className="text-3xl font-semibold text-foreground">Gestión de cuentas</h1>
          <p className="text-sm text-muted-foreground">
            Control absoluto de saldos, depósitos y performance por IB account.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            className="rounded-2xl border border-border/60 bg-card/80 px-3 py-2 text-sm"
            value={selectedAccount}
            onChange={event => setSelectedAccount(event.target.value)}
          >
            <option value="">Todas las cuentas</option>
            {accounts.map(account => (
              <option key={account.ibAccount} value={account.ibAccount}>
                {account.alias} ({account.ibAccount})
              </option>
            ))}
          </select>
          {selectedAccount ? (
            <button
              type="button"
              onClick={() => setSelectedAccount('')}
              className="rounded-2xl border border-border/60 px-3 py-2 text-xs uppercase tracking-wide text-muted-foreground hover:border-primary/60 hover:text-primary"
            >
              Limpiar
            </button>
          ) : null}
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <AccountStatCard
          label="Balance agregado"
          value={totals.totalBalance}
          helper="Suma de current balance"
          icon={Wallet}
          accent="sky"
        />
        <AccountStatCard
          label="Depósitos registrados"
          value={totals.totalDeposits}
          helper="Manual + sincronizados"
          icon={PiggyBank}
          accent="emerald"
        />
        <AccountStatCard
          label="ROI estimado"
          value={totals.roi}
          helper="Balance vs aportes"
          icon={TrendingUp}
          accent="violet"
        />
      </section>

      <section className="rounded-3xl border border-border/60 bg-card/70 p-2">
        <div className="grid gap-2 sm:grid-cols-5">
          {tabs.map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-2xl px-3 py-2 text-xs font-semibold uppercase tracking-wide transition-colors
                ${activeTab === tab.id
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted-foreground hover:bg-muted/40'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={handleOpenCreateModal}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Account
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {accounts.map(account => (
              <AccountCard
                key={account.id}
                account={account}
                onEdit={handleOpenEditModal}
              />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'balances' && (
        <AccountBalancesTable balances={balances} loading={balancesLoading} error={balancesError} />
      )}

      {activeTab === 'deposits' && (
        <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
          <DepositForm accounts={accounts} onSubmit={handleCreateDeposit} submitting={creatingDeposit} />
          <DepositsTable deposits={deposits} loading={depositsLoading} error={depositsError} />
        </div>
      )}

      {activeTab === 'history' && (
        <AccountHistoryTimeline deposits={deposits} balances={balances} />
      )}

      {activeTab === 'reports' && <PerformanceHighlights summary={performance} />}

      {activeTab !== 'overview' && accountsError ? (
        <p className="text-sm text-rose-400">{accountsError}</p>
      ) : null}
      {activeTab !== 'balances' && balancesError ? (
        <p className="text-sm text-rose-400">{balancesError}</p>
      ) : null}
      {activeTab !== 'deposits' && depositsError ? (
        <p className="text-sm text-rose-400">{depositsError}</p>
      ) : null}

      <footer className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <History className="h-4 w-4" />
        <span>Actualizado cada minuto automáticamente.</span>
        <button
          type="button"
          onClick={() => {
            refreshAccounts();
            refreshBalances();
            refreshDeposits();
          }}
          className="rounded-full border border-border/60 px-3 py-1 text-xs uppercase tracking-wide text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary"
        >
          Forzar actualización
        </button>
      </footer>

      <AccountFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        initialData={editingAccount}
        loading={modalLoading}
      />
    </div>
  );
}
