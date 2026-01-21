import { useEffect, useMemo, useState } from "react";
import { Loader2, X, Lightbulb, ShieldCheck, ArrowRightLeft } from 'lucide-react';
import { useCallback } from 'react';
import type {
  PortfolioProfile,
  Instrument,
  OptionContract,
  EquityAvailableLot,
} from '../services/portfolio.api';
import type { Account } from '@/features/accounts/services/accounts.api';
import {
  createEquityLot,
  createEquityTransaction,
  createCoveredCall,
  createCashSecuredPut,
  assignCoveredCall,
  assignCashSecuredPut,
  rollOptionContract,
  closeOptionContract,
  createBuyWrite,
} from '../services/portfolio.api';
import InstrumentSelect from './InstrumentSelect';
import CreateInstrumentModal from './CreateInstrumentModal';
import { useAvailableBuyLots } from '../hooks/useAvailableBuyLots';
import { useOptionContracts } from '../hooks/useOptionContracts';
import { formatCurrency, formatDate } from '../utils/formatting';

const today = new Date().toISOString().slice(0, 10);

function generateOCCSymbol(symbol: string, expiry: string, type: 'C' | 'P', strike: number): string {
  // 1. Symbol: 6 chars, padded with spaces
  const paddedSymbol = symbol.padEnd(6, ' ');

  // 2. Date: YYMMDD
  // expiry is YYYY-MM-DD
  const [year, month, day] = expiry.split('-');
  const datePart = `${year.slice(2)}${month}${day}`;

  // 3. Type: C or P
  const typePart = type;

  // 4. Strike: 8 digits (5 integer, 3 decimal) -> multiplied by 1000
  const strikeValue = Math.round(strike * 1000);
  const strikePart = strikeValue.toString().padStart(8, '0');

  return `${paddedSymbol}${datePart}${typePart}${strikePart}`;
}

const labelClasses =
  'mb-1 block text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground';
const inputClasses =
  'w-full rounded-2xl border border-border/60 bg-background/40 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none';

const TABS = [
  { id: 'equity-buy', label: 'Compra Equity' },
  { id: 'equity-sell', label: 'Venta Equity' },
  { id: 'covered-call', label: 'Covered Call' },
  { id: 'csp', label: 'Cash-Secured Put' },
  { id: 'assign', label: 'Asignaciones' },
  { id: 'roll', label: 'Roll' },
  { id: 'close', label: 'Cerrar' },
  { id: 'buy-write', label: 'Buy-Write' },
];

const CONTRACT_STATUS_OPTIONS: { value: ContractFilters['status']; label: string }[] = [
  { value: 'open', label: 'Abiertos' },
  { value: 'rolled', label: 'Rolled' },
  { value: 'closed', label: 'Cerrados' },
  { value: 'all', label: 'Todos' },
];

export type AccountOption = { value: string; label: string };
type LotAllocationMap = Record<number, string>;
type ContractFilters = {
  account: string;
  status: 'open' | 'rolled' | 'closed' | 'all';
  symbol: string;
};

export type CreatePositionModalProps = {
  open: boolean;
  onClose: () => void;
  onCreated: () => Promise<void> | void;
  profile: PortfolioProfile;
  defaultAccount: string | null;
  instruments: Instrument[];
  accounts: Account[];
  refreshInstruments: () => void;
};

export default function CreatePositionModal({
  open,
  onClose,
  onCreated,
  profile,
  defaultAccount,
  instruments,
  accounts,
  refreshInstruments,
}: CreatePositionModalProps) {
  const [activeTab, setActiveTab] = useState<string>('equity-buy');
  const [instrumentModalOpen, setInstrumentModalOpen] = useState(false);
  const [pendingInstrumentHandler, setPendingInstrumentHandler] =
    useState<((instrument: Instrument) => void) | null>(null);

  const accountOptions = useMemo<AccountOption[]>(
    () =>
      accounts.map(acc => ({
        value: acc.ibAccount,
        label: acc.alias ? `${acc.alias} (${acc.ibAccount})` : acc.ibAccount,
      })),
    [accounts],
  );

  const [contractFilters, setContractFilters] = useState<ContractFilters>({
    account: defaultAccount ?? accounts[0]?.ibAccount ?? '',
    status: 'open',
    symbol: '',
  });

  const handleContractFiltersChange = (patch: Partial<ContractFilters>) => {
    setContractFilters(prev => ({
      ...prev,
      ...patch,
    }));
  };

  useEffect(() => {
    setContractFilters(prev => ({
      ...prev,
      account: defaultAccount ?? prev.account ?? '',
    }));
  }, [defaultAccount]);

  const handleRequestInstrumentCreation = (handler?: (instrument: Instrument) => void) => {
    setPendingInstrumentHandler(() => handler ?? null);
    setInstrumentModalOpen(true);
  };

  const handleInstrumentCreated = (instrument: Instrument) => {
    pendingInstrumentHandler?.(instrument);
    setPendingInstrumentHandler(null);
    setInstrumentModalOpen(false);
    refreshInstruments();
  };

  const {
    contracts,
    loading: contractsLoading,
    error: contractsError,
    refresh: refreshContracts,
  } = useOptionContracts({
    profile,
    accountCode: contractFilters.account || undefined,
    status: contractFilters.status === 'all' ? undefined : contractFilters.status,
    symbol: contractFilters.symbol.trim() ? contractFilters.symbol.trim().toUpperCase() : undefined,
  });

  useEffect(() => {
    if (!open) {
      setActiveTab('equity-buy');
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-3xl border border-white/10 bg-gray-950/90 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full border border-white/10 p-1 text-gray-400 transition-colors hover:border-white/40 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="p-6 pt-10 space-y-5 max-h-[90vh] overflow-y-auto pr-2">
          <header>
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-muted-foreground">Trades</p>
            <div className="mt-1 flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-300" />
              <h2 className="text-2xl font-semibold text-white">Administrador de operaciones</h2>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Registra compras, ventas y estrategias de opciones desde un mismo lugar.
            </p>
          </header>

          <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-2xl px-3 py-2 text-xs font-semibold uppercase tracking-wide transition-colors ${activeTab === tab.id ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:bg-muted/40'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {contractsError ? (
            <p className="text-sm text-rose-400">{contractsError}</p>
          ) : null}

          <div className="rounded-3xl border border-border/60 bg-card/80 p-4 shadow-inner">
            {activeTab === 'equity-buy' && (
              <EquityBuyForm
                profile={profile}
                accounts={accountOptions}
                defaultAccount={defaultAccount}
                instruments={instruments}
                onSuccess={onCreated}
                onRequestInstrumentCreation={handleRequestInstrumentCreation}
              />
            )}

            {activeTab === 'equity-sell' && (
              <EquitySellForm
                profile={profile}
                accounts={accountOptions}
                defaultAccount={defaultAccount}
                instruments={instruments}
                onSuccess={onCreated}
                onRequestInstrumentCreation={handleRequestInstrumentCreation}
              />
            )}

            {activeTab === 'covered-call' && (
              <CoveredCallForm
                profile={profile}
                accounts={accountOptions}
                defaultAccount={defaultAccount}
                instruments={instruments}
                onSuccess={() => {
                  onCreated();
                  refreshContracts();
                }}
                onRequestInstrumentCreation={handleRequestInstrumentCreation}
              />
            )}

            {activeTab === 'csp' && (
              <CashSecuredPutForm
                profile={profile}
                accounts={accountOptions}
                defaultAccount={defaultAccount}
                instruments={instruments}
                onSuccess={() => {
                  onCreated();
                  refreshContracts();
                }}
                onRequestInstrumentCreation={handleRequestInstrumentCreation}
              />
            )}

            {activeTab === 'assign' && (
              <AssignmentsPanel
                contracts={contracts}
                contractsLoading={contractsLoading}
                onSuccess={() => {
                  onCreated();
                  refreshContracts();
                }}
              />
            )}

            {activeTab === 'roll' && (
              <RollForm
                profile={profile}
                accounts={accountOptions}
                defaultAccount={defaultAccount}
                contracts={contracts}
                contractsLoading={contractsLoading}
                contractsError={contractsError}
                contractFilters={contractFilters}
                onContractFiltersChange={handleContractFiltersChange}
                onRefreshContracts={refreshContracts}
                onSuccess={() => {
                  onCreated();
                  refreshContracts();
                }}
              />
            )}

            {activeTab === 'close' && (
              <CloseContractForm
                profile={profile}
                accounts={accountOptions}
                defaultAccount={defaultAccount}
                contracts={contracts}
                contractsLoading={contractsLoading}
                contractsError={contractsError}
                contractFilters={contractFilters}
                onContractFiltersChange={handleContractFiltersChange}
                onRefreshContracts={refreshContracts}
                onSuccess={() => {
                  onCreated();
                  refreshContracts();
                }}
              />
            )}

            {activeTab === 'buy-write' && (
              <BuyWriteForm
                profile={profile}
                accounts={accountOptions}
                defaultAccount={defaultAccount}
                instruments={instruments}
                onSuccess={onCreated}
                onRequestInstrumentCreation={handleRequestInstrumentCreation}
              />
            )}
          </div>
        </div>
      </div>

      <CreateInstrumentModal
        open={instrumentModalOpen}
        onClose={() => {
          setInstrumentModalOpen(false);
          setPendingInstrumentHandler(null);
        }}
        onCreated={handleInstrumentCreated}
      />
    </div>
  );
}

type BaseFormProps = {
  profile: PortfolioProfile;
  accounts: AccountOption[];
  defaultAccount: string | null;
  instruments: Instrument[];
  onSuccess: () => Promise<void> | void;
  onRequestInstrumentCreation: (handler?: (instrument: Instrument) => void) => void;
};

type ContractFormProps = {
  profile: PortfolioProfile;
  accounts: AccountOption[];
  defaultAccount: string | null;
  contracts: OptionContract[];
  contractsLoading: boolean;
  contractsError: string | null;
  contractFilters: ContractFilters;
  onContractFiltersChange: (patch: Partial<ContractFilters>) => void;
  onRefreshContracts: () => void;
  onSuccess: () => Promise<void> | void;
};

function AccountSelect({
  accounts,
  value,
  onChange,
}: {
  accounts: AccountOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className={labelClasses}>Cuenta</label>
      <select className={inputClasses} value={value} onChange={e => onChange(e.target.value)}>
        <option value="">Selecciona cuenta</option>
        {accounts.map(account => (
          <option key={account.value} value={account.value}>
            {account.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function LotAllocationEditor({
  lots,
  loading,
  allocationMap,
  onChange,
}: {
  lots: EquityAvailableLot[];
  loading: boolean;
  allocationMap: LotAllocationMap;
  onChange: (lotId: number, value: string) => void;
}) {
  return (
    <div>
      <p className={labelClasses}>Asignaciones</p>
      <div className="max-h-60 space-y-2 overflow-y-auto rounded-2xl border border-border/60 bg-background/20 p-3">
        {loading ? (
          <p className="text-sm text-muted-foreground">Cargando lotes...</p>
        ) : lots.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay lotes disponibles.</p>
        ) : (
          lots.map(lot => (
            <div
              key={lot.buyLotId}
              className="flex items-center justify-between gap-3 rounded-xl border border-border/40 bg-background/40 px-3 py-2"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">{lot.symbol}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(lot.tradeDate)} · {formatCurrency(lot.price, lot.currency)} · {lot.sharesAvailable} disp.
                </p>
              </div>
              <input
                type="number"
                min="0"
                max={lot.sharesAvailable}
                step="any"
                className="w-24 rounded-xl border border-border/60 bg-background/20 px-2 py-1 text-sm text-right"
                value={allocationMap[lot.buyLotId] ?? ''}
                onChange={e => onChange(lot.buyLotId, e.target.value)}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
function EquityBuyForm({
  profile,
  accounts,
  defaultAccount,
  instruments,
  onSuccess,
  onRequestInstrumentCreation,
}: BaseFormProps) {
  const [accountCode, setAccountCode] = useState(defaultAccount ?? accounts[0]?.value ?? '');
  const [instrument, setInstrument] = useState<Instrument | null>(null);
  const [tradeDate, setTradeDate] = useState(today);
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [commission, setCommission] = useState('');
  const [fees, setFees] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!instrument || !accountCode || !quantity || !price) {
      setError('Completa instrumento, cuenta, cantidad y precio.');
      return;
    }
    setLoading(true);
    setStatus(null);
    setError(null);
    try {
      await createEquityLot({
        profile,
        accountCode,
        instrumentId: instrument.id,
        symbol: instrument.symbol,
        name: instrument.name,
        currency: instrument.currency,
        tradeDate,
        quantity: Number(quantity),
        price: Number(price),
        commission: Number(commission || 0),
        fees: Number(fees || 0),
        notes: notes || undefined,
      });
      setStatus('Compra registrada.');
      setQuantity('');
      setPrice('');
      setCommission('');
      setFees('');
      setNotes('');
      await onSuccess();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo registrar la compra.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <AccountSelect accounts={accounts} value={accountCode} onChange={setAccountCode} />
        <InstrumentSelect
          instruments={instruments}
          value={instrument?.id ?? null}
          onChange={inst => setInstrument(inst)}
          onCreateNew={() => onRequestInstrumentCreation(setInstrument)}
        />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label className={labelClasses}>Fecha</label>
          <input type="date" className={inputClasses} value={tradeDate} onChange={e => setTradeDate(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Cantidad</label>
          <input type="number" min="0" step="any" className={inputClasses} value={quantity} onChange={e => setQuantity(e.target.value)} />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label className={labelClasses}>Precio</label>
          <input type="number" min="0" step="any" className={inputClasses} value={price} onChange={e => setPrice(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Comisión</label>
          <input type="number" min="0" step="any" className={inputClasses} value={commission} onChange={e => setCommission(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Fees</label>
          <input type="number" min="0" step="any" className={inputClasses} value={fees} onChange={e => setFees(e.target.value)} />
        </div>
      </div>
      <div>
        <label className={labelClasses}>Notas</label>
        <textarea className={`${inputClasses} min-h-[80px]`} value={notes} onChange={e => setNotes(e.target.value)} />
      </div>
      {status ? <p className="text-sm text-emerald-400">{status}</p> : null}
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      <button
        type="submit"
        disabled={loading}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Registrar compra
      </button>
    </form>
  );
}
function EquitySellForm({
  profile,
  accounts,
  defaultAccount,
  instruments,
  onSuccess,
  onRequestInstrumentCreation,
}: BaseFormProps) {
  const [accountCode, setAccountCode] = useState(defaultAccount ?? accounts[0]?.value ?? '');
  const [instrument, setInstrument] = useState<Instrument | null>(null);
  const [tradeDate, setTradeDate] = useState(today);
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [commission, setCommission] = useState('');
  const [fees, setFees] = useState('');
  const [taxRate, setTaxRate] = useState('');
  const [fifoIfMissing, setFifoIfMissing] = useState(true);
  const [notes, setNotes] = useState('');
  const [allocationMap, setAllocationMap] = useState<LotAllocationMap>({});
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { lots, loading: lotsLoading, error: lotsError, refresh: refreshLots } = useAvailableBuyLots({
    profile,
    accountCode,
    instrumentId: instrument?.id,
  });

  useEffect(() => setAllocationMap({}), [accountCode, instrument]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!instrument || !accountCode) {
      setError('Selecciona instrumento y cuenta.');
      return;
    }
    const qty = Math.abs(Number(quantity) || 0);
    if (qty <= 0) {
      setError('La cantidad debe ser mayor a cero.');
      return;
    }
    const allocations = Object.entries(allocationMap)
      .map(([lotId, value]) => ({ buyLotId: Number(lotId), shares: Number(value) || 0 }))
      .filter(item => item.shares > 0);
    const totalAlloc = allocations.reduce((sum, item) => sum + item.shares, 0);
    const mustMatch = allocations.length > 0 || !fifoIfMissing;
    if (mustMatch && totalAlloc !== qty) {
      setError('La suma de acciones asignadas debe coincidir con la cantidad.');
      return;
    }

    setLoading(true);
    setError(null);
    setStatus(null);
    try {
      await createEquityTransaction({
        tx: {
          profile,
          accountCode,
          instrumentId: instrument.id,
          symbol: instrument.symbol,
          name: instrument.name,
          currency: instrument.currency,
          tradeDate,
          quantity: -qty,
          price: Number(price) || 0,
          commission: Number(commission || 0),
          fees: Number(fees || 0),
          notes: notes || undefined,
        },
        allocations,
        taxRate: taxRate ? Number(taxRate) : undefined,
        fifoIfMissing,
        withPrices: true,
      });
      setStatus('Venta registrada.');
      setQuantity('');
      setPrice('');
      setCommission('');
      setFees('');
      setTaxRate('');
      setNotes('');
      setAllocationMap({});
      await onSuccess();
      refreshLots();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo registrar la venta.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <AccountSelect accounts={accounts} value={accountCode} onChange={setAccountCode} />
        <InstrumentSelect
          instruments={instruments}
          value={instrument?.id ?? null}
          onChange={inst => setInstrument(inst)}
          onCreateNew={() => onRequestInstrumentCreation(setInstrument)}
        />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label className={labelClasses}>Fecha</label>
          <input type="date" className={inputClasses} value={tradeDate} onChange={e => setTradeDate(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Cantidad</label>
          <input type="number" min="0" step="any" className={inputClasses} value={quantity} onChange={e => setQuantity(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Precio</label>
          <input type="number" step="any" className={inputClasses} value={price} onChange={e => setPrice(e.target.value)} />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label className={labelClasses}>Comisión</label>
          <input type="number" step="any" className={inputClasses} value={commission} onChange={e => setCommission(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Fees</label>
          <input type="number" step="any" className={inputClasses} value={fees} onChange={e => setFees(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Tasa</label>
          <input type="number" step="any" className={inputClasses} value={taxRate} onChange={e => setTaxRate(e.target.value)} />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-border/60 bg-transparent text-primary focus:ring-primary"
          checked={fifoIfMissing}
          onChange={e => setFifoIfMissing(e.target.checked)}
        />
        Usar FIFO si faltan asignaciones
      </label>
      <LotAllocationEditor
        lots={lots}
        loading={lotsLoading}
        allocationMap={allocationMap}
        onChange={(lotId, value) => setAllocationMap(prev => ({ ...prev, [lotId]: value }))}
      />
      {lotsError ? <p className="text-sm text-rose-400">{lotsError}</p> : null}
      <div>
        <label className={labelClasses}>Notas</label>
        <textarea className={`${inputClasses} min-h-[80px]`} value={notes} onChange={e => setNotes(e.target.value)} />
      </div>
      {status ? <p className="text-sm text-emerald-400">{status}</p> : null}
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      <button
        type="submit"
        disabled={loading}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Registrar venta
      </button>
    </form>
  );
}
function CoveredCallForm({
  profile,
  accounts,
  defaultAccount,
  instruments,
  onSuccess,
  onRequestInstrumentCreation,
}: BaseFormProps) {
  const [accountCode, setAccountCode] = useState(defaultAccount ?? accounts[0]?.value ?? '');
  const [instrument, setInstrument] = useState<Instrument | null>(null);
  const [optionSymbol, setOptionSymbol] = useState('');
  const [strike, setStrike] = useState('');
  const [expiry, setExpiry] = useState('');
  const [contractsCount, setContractsCount] = useState('1');
  const [multiplier, setMultiplier] = useState('100');
  const [entryPrice, setEntryPrice] = useState('');
  const [commission, setCommission] = useState('');
  const [fees, setFees] = useState('');
  const [notes, setNotes] = useState('');
  const [allocationMap, setAllocationMap] = useState<LotAllocationMap>({});
  const [fifoIfMissing, setFifoIfMissing] = useState(true);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { lots, loading: lotsLoading, error: lotsError } = useAvailableBuyLots({
    profile,
    accountCode,
    instrumentId: instrument?.id,
  });

  useEffect(() => setAllocationMap({}), [accountCode, instrument]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!instrument || !accountCode || !optionSymbol || !strike || !expiry || !entryPrice) {
      setError('Completa todos los datos requeridos.');
      return;
    }
    const allocations = Object.entries(allocationMap)
      .map(([lotId, value]) => ({ buyLotId: Number(lotId), shares: Number(value) || 0 }))
      .filter(item => item.shares > 0);

    setLoading(true);
    setStatus(null);
    setError(null);
    try {
      await createCoveredCall({
        profile,
        accountCode,
        symbol: instrument.symbol,
        optionSymbol,
        strike: Number(strike),
        expiry,
        contracts: Number(contractsCount) || 0,
        multiplier: Number(multiplier) || 100,
        entryPrice: Number(entryPrice),
        commission: Number(commission || 0),
        fees: Number(fees || 0),
        notes: notes || undefined,
        allocations,
        fifoIfMissing,
      });
      setStatus('Covered call registrada.');
      await onSuccess();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo registrar la operación.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <AccountSelect accounts={accounts} value={accountCode} onChange={setAccountCode} />
        <InstrumentSelect
          instruments={instruments}
          value={instrument?.id ?? null}
          onChange={inst => setInstrument(inst)}
          onCreateNew={() => onRequestInstrumentCreation(setInstrument)}
        />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label className={labelClasses}>Option Symbol</label>
          <input className={inputClasses} value={optionSymbol} onChange={e => setOptionSymbol(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Strike</label>
          <input type="number" step="any" className={inputClasses} value={strike} onChange={e => setStrike(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Vencimiento</label>
          <input type="date" className={inputClasses} value={expiry} onChange={e => setExpiry(e.target.value)} />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <div>
          <label className={labelClasses}>Contratos</label>
          <input type="number" min="1" className={inputClasses} value={contractsCount} onChange={e => setContractsCount(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Multiplicador</label>
          <input type="number" min="1" className={inputClasses} value={multiplier} onChange={e => setMultiplier(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Prima</label>
          <input type="number" step="any" className={inputClasses} value={entryPrice} onChange={e => setEntryPrice(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Comisión</label>
          <input type="number" step="any" className={inputClasses} value={commission} onChange={e => setCommission(e.target.value)} />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label className={labelClasses}>Fees</label>
          <input type="number" step="any" className={inputClasses} value={fees} onChange={e => setFees(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-border/60 bg-transparent text-primary focus:ring-primary"
            checked={fifoIfMissing}
            onChange={e => setFifoIfMissing(e.target.checked)}
          />
          FIFO si faltan lotes
        </label>
      </div>
      <LotAllocationEditor
        lots={lots}
        loading={lotsLoading}
        allocationMap={allocationMap}
        onChange={(lotId, value) => setAllocationMap(prev => ({ ...prev, [lotId]: value }))}
      />
      {lotsError ? <p className="text-sm text-rose-400">{lotsError}</p> : null}
      <div>
        <label className={labelClasses}>Notas</label>
        <textarea className={`${inputClasses} min-h-[80px]`} value={notes} onChange={e => setNotes(e.target.value)} />
      </div>
      {status ? <p className="text-sm text-emerald-400">{status}</p> : null}
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      <button
        type="submit"
        disabled={loading}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Registrar covered call
      </button>
    </form>
  );
}
function CashSecuredPutForm({
  profile,
  accounts,
  defaultAccount,
  instruments,
  onSuccess,
  onRequestInstrumentCreation,
}: BaseFormProps) {
  const [accountCode, setAccountCode] = useState(defaultAccount ?? accounts[0]?.value ?? '');
  const [instrument, setInstrument] = useState<Instrument | null>(null);
  const [optionSymbol, setOptionSymbol] = useState('');
  const [strike, setStrike] = useState('');
  const [expiry, setExpiry] = useState('');
  const [contractsCount, setContractsCount] = useState('1');
  const [multiplier, setMultiplier] = useState('100');
  const [entryPrice, setEntryPrice] = useState('');
  const [premiumDate, setPremiumDate] = useState(today);
  const [commission, setCommission] = useState('');
  const [fees, setFees] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!instrument || !accountCode || !optionSymbol || !strike || !expiry || !entryPrice) {
      setError('Completa todos los datos requeridos.');
      return;
    }
    setLoading(true);
    setStatus(null);
    setError(null);
    try {
      await createCashSecuredPut({
        profile,
        accountCode,
        symbol: instrument.symbol,
        optionSymbol,
        optionRight: 'P',
        strike: Number(strike),
        expiry,
        contracts: Number(contractsCount) || 0,
        multiplier: Number(multiplier) || 100,
        entryPrice: Number(entryPrice),
        premiumDate,
        commission: Number(commission || 0),
        fees: Number(fees || 0),
        notes: notes || undefined,
      });
      setStatus('Cash-secured put registrada.');
      await onSuccess();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo registrar la CSP.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <AccountSelect accounts={accounts} value={accountCode} onChange={setAccountCode} />
        <InstrumentSelect
          instruments={instruments}
          value={instrument?.id ?? null}
          onChange={inst => setInstrument(inst)}
          onCreateNew={() => onRequestInstrumentCreation(setInstrument)}
        />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label className={labelClasses}>Option Symbol</label>
          <input className={inputClasses} value={optionSymbol} onChange={e => setOptionSymbol(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Strike</label>
          <input type="number" step="any" className={inputClasses} value={strike} onChange={e => setStrike(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Vencimiento</label>
          <input type="date" className={inputClasses} value={expiry} onChange={e => setExpiry(e.target.value)} />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <div>
          <label className={labelClasses}>Contratos</label>
          <input type="number" min="1" className={inputClasses} value={contractsCount} onChange={e => setContractsCount(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Multiplicador</label>
          <input type="number" min="1" className={inputClasses} value={multiplier} onChange={e => setMultiplier(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Prima</label>
          <input type="number" step="any" className={inputClasses} value={entryPrice} onChange={e => setEntryPrice(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Fecha prima</label>
          <input type="date" className={inputClasses} value={premiumDate} onChange={e => setPremiumDate(e.target.value)} />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label className={labelClasses}>Comisión</label>
          <input type="number" step="any" className={inputClasses} value={commission} onChange={e => setCommission(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Fees</label>
          <input type="number" step="any" className={inputClasses} value={fees} onChange={e => setFees(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Notas</label>
          <input className={inputClasses} value={notes} onChange={e => setNotes(e.target.value)} />
        </div>
      </div>
      {status ? <p className="text-sm text-emerald-400">{status}</p> : null}
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      <button
        type="submit"
        disabled={loading}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Registrar CSP
      </button>
    </form>
  );
}
function AssignmentsPanel({
  contracts,
  contractsLoading,
  onSuccess,
}: {
  contracts: OptionContract[];
  contractsLoading: boolean;
  onSuccess: () => Promise<void> | void;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <AssignmentFormCsp contracts={contracts} loading={contractsLoading} onSuccess={onSuccess} />
      <AssignmentFormCc contracts={contracts} loading={contractsLoading} onSuccess={onSuccess} />
    </div>
  );
}

function AssignmentFormCsp({
  contracts,
  loading,
  onSuccess,
}: {
  contracts: OptionContract[];
  loading: boolean;
  onSuccess: () => Promise<void> | void;
}) {
  const cspContracts = contracts.filter(contract => contract.optionRight === 'P');
  const [contractId, setContractId] = useState<string>('');
  const [tradeDate, setTradeDate] = useState(today);
  const [commission, setCommission] = useState('');
  const [fees, setFees] = useState('');
  const [notes, setNotes] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [instrumentId, setInstrumentId] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (cspContracts.length > 0 && !contractId) {
      const first = cspContracts[0];
      setContractId(String(first.id));
      setCurrency(first.currency ?? 'USD');
      setSymbol(first.symbol);
      setName(first.symbol);
    }
  }, [cspContracts, contractId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const selected = cspContracts.find(contract => String(contract.id) === contractId);
    if (!selected) {
      setError('Selecciona un contrato.');
      return;
    }
    setSubmitting(true);
    setError(null);
    setStatus(null);
    try {
      await assignCashSecuredPut(selected.id, {
        tradeDate,
        commission: Number(commission || 0),
        fees: Number(fees || 0),
        notes: notes || undefined,
        instrumentId: instrumentId ? Number(instrumentId) : null,
        symbol: symbol || selected.symbol,
        name: name || selected.symbol,
        currency,
      });
      setStatus('Asignación registrada.');
      await onSuccess();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo registrar la asignación.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border/50 bg-background/30 p-4">
      <div className="mb-3 flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-emerald-400" />
        <h3 className="text-lg font-semibold text-foreground">Asignar CSP</h3>
      </div>
      {loading ? (
        <p className="text-sm text-muted-foreground">Cargando contratos...</p>
      ) : (
        <form className="space-y-3" onSubmit={handleSubmit}>
          <div>
            <label className={labelClasses}>Contrato</label>
            <select className={inputClasses} value={contractId} onChange={e => setContractId(e.target.value)}>
              <option value="">Selecciona contrato</option>
              {cspContracts.map(contract => (
                <option key={`csp-${contract.id}`} value={String(contract.id)}>
                  {contract.optionSymbol} · {contract.accountCode} ({contract.status})
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label className={labelClasses}>Fecha</label>
              <input type="date" className={inputClasses} value={tradeDate} onChange={e => setTradeDate(e.target.value)} />
            </div>
            <div>
              <label className={labelClasses}>Moneda</label>
              <input className={inputClasses} value={currency} onChange={e => setCurrency(e.target.value)} />
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label className={labelClasses}>Comisión</label>
              <input type="number" step="any" className={inputClasses} value={commission} onChange={e => setCommission(e.target.value)} />
            </div>
            <div>
              <label className={labelClasses}>Fees</label>
              <input type="number" step="any" className={inputClasses} value={fees} onChange={e => setFees(e.target.value)} />
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label className={labelClasses}>Instrument ID</label>
              <input className={inputClasses} value={instrumentId} onChange={e => setInstrumentId(e.target.value)} />
            </div>
            <div>
              <label className={labelClasses}>Símbolo</label>
              <input className={inputClasses} value={symbol} onChange={e => setSymbol(e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelClasses}>Nombre</label>
            <input className={inputClasses} value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div>
            <label className={labelClasses}>Notas</label>
            <textarea className={`${inputClasses} min-h-[60px]`} value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
          {status ? <p className="text-sm text-emerald-400">{status}</p> : null}
          {error ? <p className="text-sm text-rose-400">{error}</p> : null}
          <button
            type="submit"
            disabled={submitting}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-2xl border border-emerald-400/40 text-sm font-semibold text-emerald-200 transition-colors hover:bg-emerald-400/10 disabled:opacity-50"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Confirmar asignación
          </button>
        </form>
      )}
    </div>
  );
}

function AssignmentFormCc({
  contracts,
  loading,
  onSuccess,
}: {
  contracts: OptionContract[];
  loading: boolean;
  onSuccess: () => Promise<void> | void;
}) {
  const ccContracts = contracts.filter(contract => contract.optionRight === 'C');
  const [contractId, setContractId] = useState<string>('');
  const [tradeDate, setTradeDate] = useState(today);
  const [commission, setCommission] = useState('');
  const [fees, setFees] = useState('');
  const [taxRate, setTaxRate] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (ccContracts.length > 0 && !contractId) {
      setContractId(String(ccContracts[0].id));
    }
  }, [ccContracts, contractId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!contractId) {
      setError('Selecciona un contrato.');
      return;
    }
    setSubmitting(true);
    setStatus(null);
    setError(null);
    try {
      await assignCoveredCall(contractId, {
        tradeDate,
        commission: Number(commission || 0),
        fees: Number(fees || 0),
        notes: notes || undefined,
        taxRate: taxRate ? Number(taxRate) : undefined,
      });
      setStatus('Asignación registrada.');
      await onSuccess();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo registrar la asignación.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border/50 bg-background/30 p-4">
      <div className="mb-3 flex items-center gap-2">
        <ArrowRightLeft className="h-4 w-4 text-sky-400" />
        <h3 className="text-lg font-semibold text-foreground">Asignar Covered Call</h3>
      </div>
      {loading ? (
        <p className="text-sm text-muted-foreground">Cargando contratos...</p>
      ) : (
        <form className="space-y-3" onSubmit={handleSubmit}>
          <div>
            <label className={labelClasses}>Contrato</label>
            <select className={inputClasses} value={contractId} onChange={e => setContractId(e.target.value)}>
              <option value="">Selecciona contrato</option>
              {ccContracts.map(contract => (
                <option key={`cc-${contract.id}`} value={String(contract.id)}>
                  {contract.optionSymbol} · {contract.accountCode} ({contract.status})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClasses}>Fecha</label>
            <input type="date" className={inputClasses} value={tradeDate} onChange={e => setTradeDate(e.target.value)} />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label className={labelClasses}>Comisión</label>
              <input type="number" step="any" className={inputClasses} value={commission} onChange={e => setCommission(e.target.value)} />
            </div>
            <div>
              <label className={labelClasses}>Fees</label>
              <input type="number" step="any" className={inputClasses} value={fees} onChange={e => setFees(e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelClasses}>Tax Rate</label>
            <input type="number" step="any" className={inputClasses} value={taxRate} onChange={e => setTaxRate(e.target.value)} />
          </div>
          <div>
            <label className={labelClasses}>Notas</label>
            <textarea className={`${inputClasses} min-h-[60px]`} value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
          {status ? <p className="text-sm text-emerald-400">{status}</p> : null}
          {error ? <p className="text-sm text-rose-400">{error}</p> : null}
          <button
            type="submit"
            disabled={submitting}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-2xl border border-sky-400/40 text-sm font-semibold text-sky-300 transition-colors hover:bg-sky-400/10 disabled:opacity-50"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Confirmar asignación
          </button>
        </form>
      )}
    </div>
  );
}
function RollForm({
  profile,
  accounts,
  defaultAccount,
  contracts,
  contractsLoading,
  contractsError,
  contractFilters,
  onContractFiltersChange,
  onRefreshContracts,
  onSuccess,
}: {
  profile: PortfolioProfile;
  accounts: AccountOption[];
  defaultAccount: string | null;
  contracts: OptionContract[];
  contractsLoading: boolean;
  contractsError?: string | null;
  contractFilters: ContractFilters;
  onContractFiltersChange: (patch: Partial<ContractFilters>) => void;
  onRefreshContracts: () => void;
  onSuccess: () => Promise<void> | void;
}) {
  const [contractId, setContractId] = useState<string>('');
  const [closePrice, setClosePrice] = useState('');
  const [closeCommission, setCloseCommission] = useState('');
  const [closeFees, setCloseFees] = useState('');
  const [closeNotes, setCloseNotes] = useState('');
  const [reuseCover, setReuseCover] = useState(true);
  const [fifoIfMissing, setFifoIfMissing] = useState(true);
  const [newContract, setNewContract] = useState({
    accountCode: defaultAccount ?? accounts[0]?.value ?? '',
    symbol: '',
    optionSymbol: '',
    optionRight: 'C',
    strike: '',
    expiry: '',
    contracts: '1',
    multiplier: '100',
    entryPrice: '',
    commission: '',
    fees: '',
    notes: '',
  });
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleContractChange = useCallback(
    (value: string) => {
      setContractId(value);
      const contract = contracts.find(item => String(item.id) === value);
      if (contract) {
        setNewContract(prev => ({
          ...prev,
          accountCode: contract.accountCode,
          symbol: contract.symbol,
          optionSymbol: contract.optionSymbol,
          optionRight: contract.optionRight,
          strike: contract.strike.toString(),
          expiry: contract.expiry.slice(0, 10),
          contracts: contract.contracts.toString(),
          multiplier: contract.multiplier.toString(),
          entryPrice: '',
          commission: '',
          fees: '',
        }));
      }
    },
    [contracts],
  );

  const selectedContract = useMemo(
    () => contracts.find(item => String(item.id) === contractId),
    [contracts, contractId],
  );

  useEffect(() => {
    if (contracts.length === 0) {
      setContractId('');
      return;
    }
    const exists = contracts.some(item => String(item.id) === contractId);
    if (!contractId || !exists) {
      handleContractChange(String(contracts[0].id));
    }
  }, [contracts, contractId, handleContractChange]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!contractId || !selectedContract) {
      setError('Selecciona un contrato válido.');
      return;
    }
    const rollContractId = selectedContract.id;
    if (!newContract.expiry || !newContract.entryPrice) {
      setError('Completa prima y vencimiento del nuevo contrato.');
      return;
    }

    setLoading(true);
    setError(null);
    setStatus(null);
    try {
      await rollOptionContract(rollContractId, {
        closePrice: Number(closePrice || 0),
        closeCommission: Number(closeCommission || 0),
        closeFees: Number(closeFees || 0),
        closeNotes: closeNotes || undefined,
        reuseCover,
        fifoIfMissing,
        newContract: {
          profile,
          accountCode: newContract.accountCode,
          symbol: newContract.symbol,
          optionSymbol: newContract.optionSymbol,
          optionRight: newContract.optionRight as 'C' | 'P',
          strike: Number(newContract.strike || 0),
          expiry: newContract.expiry,
          contracts: Number(newContract.contracts || 0),
          multiplier: Number(newContract.multiplier || 100),
          entryPrice: Number(newContract.entryPrice),
          commission: Number(newContract.commission || 0),
          fees: Number(newContract.fees || 0),
          notes: newContract.notes || undefined,
        },
      });
      setStatus('Roll ejecutado correctamente.');
      await onSuccess();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo ejecutar el roll.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-3xl border border-border/60 bg-background/20 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              Contratos
            </p>
            <p className="text-sm text-muted-foreground">
              Filtra por cuenta, símbolo o estado (por defecto verás los abiertos).
            </p>
          </div>
          <button
            type="button"
            onClick={onRefreshContracts}
            disabled={contractsLoading}
            className="flex items-center gap-2 rounded-2xl border border-border/60 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
          >
            {contractsLoading && <Loader2 className="h-3 w-3 animate-spin" />}
            Actualizar
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <label className={labelClasses}>Cuenta filtro</label>
            <select
              className={inputClasses}
              value={contractFilters.account}
              onChange={e => onContractFiltersChange({ account: e.target.value })}
            >
              <option value="">Todas</option>
              {accounts.map(account => (
                <option key={`filter-${account.value}`} value={account.value}>
                  {account.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClasses}>Estado</label>
            <select
              className={inputClasses}
              value={contractFilters.status}
              onChange={e => onContractFiltersChange({ status: e.target.value as ContractFilters['status'] })}
            >
              {CONTRACT_STATUS_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClasses}>Símbolo</label>
            <input
              className={inputClasses}
              placeholder="Ej. BITF"
              value={contractFilters.symbol}
              onChange={e => onContractFiltersChange({ symbol: e.target.value.toUpperCase() })}
            />
          </div>
        </div>
        {contractsError ? (
          <p className="text-sm text-rose-400">{contractsError}</p>
        ) : (
          <p className="text-xs text-muted-foreground">
            {contractsLoading ? 'Buscando contratos...' : `${contracts.length} contrato(s) encontrados.`}
          </p>
        )}
      </div>

      <div className="rounded-3xl border border-border/70 bg-background/20 p-4 space-y-3">
        <div>
          <label className={labelClasses}>Contrato</label>
          <select className={inputClasses} value={contractId} onChange={e => handleContractChange(e.target.value)}>
            <option value="">Selecciona contrato</option>
            {contracts.map(contract => (
              <option key={`roll-${contract.id}`} value={String(contract.id)}>
                {contract.optionSymbol} · {contract.accountCode} ({contract.status})
              </option>
            ))}
          </select>
        </div>
        <div className="rounded-2xl border border-border/50 bg-background/30 p-3">
          {selectedContract ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                    Contrato seleccionado
                  </p>
                  <p className="text-base font-semibold text-foreground">{selectedContract.optionSymbol}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedContract.symbol} · {selectedContract.accountCode}
                  </p>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
                  {selectedContract.status}
                </span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground">Strike</p>
                  <p className="font-semibold">
                    {formatCurrency(selectedContract.strike, selectedContract.currency ?? 'USD')}
                  </p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground">Vencimiento</p>
                  <p className="font-semibold">{formatDate(selectedContract.expiry)}</p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground">Prima cobr.</p>
                  <p className="font-semibold">
                    {formatCurrency(selectedContract.entryPrice, selectedContract.currency ?? 'USD')}
                  </p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground">Contratos</p>
                  <p className="font-semibold">
                    {selectedContract.contracts} × {selectedContract.multiplier}
                  </p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground">Prima fecha</p>
                  <p className="font-semibold">{formatDate(selectedContract.premiumDate ?? selectedContract.createdAt)}</p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground">Actualizado</p>
                  <p className="font-semibold">{formatDate(selectedContract.updatedAt)}</p>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              {contractsLoading ? 'Cargando detalle del contrato...' : 'Selecciona un contrato para ver sus detalles.'}
            </p>
          )}
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label className={labelClasses}>Precio cierre</label>
          <input type="number" step="any" className={inputClasses} value={closePrice} onChange={e => setClosePrice(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Comisión cierre</label>
          <input type="number" step="any" className={inputClasses} value={closeCommission} onChange={e => setCloseCommission(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Fees cierre</label>
          <input type="number" step="any" className={inputClasses} value={closeFees} onChange={e => setCloseFees(e.target.value)} />
        </div>
      </div>
      <div>
        <label className={labelClasses}>Notas de cierre</label>
        <textarea className={`${inputClasses} min-h-[60px]`} value={closeNotes} onChange={e => setCloseNotes(e.target.value)} />
      </div>
      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" className="h-4 w-4 rounded border-border/60 bg-transparent text-primary focus:ring-primary" checked={reuseCover} onChange={e => setReuseCover(e.target.checked)} />
          Reusar cobertura existente
        </label>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" className="h-4 w-4 rounded border-border/60 bg-transparent text-primary focus:ring-primary" checked={fifoIfMissing} onChange={e => setFifoIfMissing(e.target.checked)} />
          FIFO si faltan lotes
        </label>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label className={labelClasses}>Cuenta nueva</label>
          <select
            className={inputClasses}
            value={newContract.accountCode}
            onChange={e => setNewContract(prev => ({ ...prev, accountCode: e.target.value }))}
          >
            <option value="">Selecciona cuenta</option>
            {accounts.map(account => (
              <option key={account.value} value={account.value}>
                {account.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClasses}>Option Symbol</label>
          <input className={inputClasses} value={newContract.optionSymbol} onChange={e => setNewContract(prev => ({ ...prev, optionSymbol: e.target.value }))} />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <div>
          <label className={labelClasses}>Tipo</label>
          <select className={inputClasses} value={newContract.optionRight} onChange={e => setNewContract(prev => ({ ...prev, optionRight: e.target.value }))}>
            <option value="C">Call</option>
            <option value="P">Put</option>
          </select>
        </div>
        <div>
          <label className={labelClasses}>Strike</label>
          <input type="number" step="any" className={inputClasses} value={newContract.strike} onChange={e => setNewContract(prev => ({ ...prev, strike: e.target.value }))} />
        </div>
        <div>
          <label className={labelClasses}>Vencimiento</label>
          <input type="date" className={inputClasses} value={newContract.expiry} onChange={e => setNewContract(prev => ({ ...prev, expiry: e.target.value }))} />
        </div>
        <div>
          <label className={labelClasses}>Contratos</label>
          <input type="number" min="1" className={inputClasses} value={newContract.contracts} onChange={e => setNewContract(prev => ({ ...prev, contracts: e.target.value }))} />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <div>
          <label className={labelClasses}>Multiplicador</label>
          <input type="number" min="1" className={inputClasses} value={newContract.multiplier} onChange={e => setNewContract(prev => ({ ...prev, multiplier: e.target.value }))} />
        </div>
        <div>
          <label className={labelClasses}>Prima</label>
          <input type="number" step="any" className={inputClasses} value={newContract.entryPrice} onChange={e => setNewContract(prev => ({ ...prev, entryPrice: e.target.value }))} />
        </div>
        <div>
          <label className={labelClasses}>Comisión</label>
          <input type="number" step="any" className={inputClasses} value={newContract.commission} onChange={e => setNewContract(prev => ({ ...prev, commission: e.target.value }))} />
        </div>
        <div>
          <label className={labelClasses}>Fees</label>
          <input type="number" step="any" className={inputClasses} value={newContract.fees} onChange={e => setNewContract(prev => ({ ...prev, fees: e.target.value }))} />
        </div>
      </div>
      <div>
        <label className={labelClasses}>Notas</label>
        <textarea className={`${inputClasses} min-h-[60px]`} value={newContract.notes} onChange={e => setNewContract(prev => ({ ...prev, notes: e.target.value }))} />
      </div>
      {status ? <p className="text-sm text-emerald-400">{status}</p> : null}
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      <button
        type="submit"
        disabled={loading}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Ejecutar roll
      </button>
    </form>
  );
}



function CloseContractForm({
  profile,
  accounts,
  defaultAccount,
  contracts,
  contractsLoading,
  contractsError,
  contractFilters,
  onContractFiltersChange,
  onRefreshContracts,
  onSuccess,
}: ContractFormProps) {
  const [selectedContractId, setSelectedContractId] = useState<number | null>(null);
  const [closePrice, setClosePrice] = useState('');
  const [closeCommission, setCloseCommission] = useState('');
  const [closeFees, setCloseFees] = useState('');
  const [closeDate, setCloseDate] = useState(today);
  const [closeNotes, setCloseNotes] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const selectedContract = useMemo(
    () => contracts.find(c => c.id === selectedContractId),
    [contracts, selectedContractId],
  );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedContractId || !closePrice || !closeDate) {
      setError('Selecciona contrato, precio y fecha.');
      return;
    }

    setLoading(true);
    setStatus(null);
    setError(null);
    try {
      await closeOptionContract(selectedContractId, {
        closePrice: Number(closePrice),
        closeCommission: Number(closeCommission || 0),
        closeFees: Number(closeFees || 0),
        closeDate,
        closeNotes: closeNotes || undefined,
      });
      setStatus('Contrato cerrado exitosamente.');
      setClosePrice('');
      setCloseCommission('');
      setCloseFees('');
      setCloseNotes('');
      setSelectedContractId(null);
      await onSuccess();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo cerrar el contrato.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
        <div className="md:col-span-1">
          <label className={labelClasses}>Cuenta</label>
          <select
            className={inputClasses}
            value={contractFilters.account}
            onChange={e => onContractFiltersChange({ account: e.target.value })}
          >
            <option value="">Todas</option>
            {accounts.map(acc => (
              <option key={acc.value} value={acc.value}>
                {acc.label}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className={labelClasses}>Contrato a cerrar</label>
          <select
            className={inputClasses}
            value={selectedContractId ?? ''}
            onChange={e => setSelectedContractId(Number(e.target.value) || null)}
          >
            <option value="">Selecciona contrato...</option>
            {contracts.map(c => (
              <option key={c.id} value={c.id}>
                {c.symbol} {c.optionSymbol} ({c.optionRight} {c.strike} {c.expiry})
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedContract && (
        <div className="rounded-2xl border border-border/40 bg-background/20 p-3 text-sm text-muted-foreground">
          <p>
            <span className="font-semibold text-foreground">Detalles:</span> {selectedContract.contracts} contratos de{' '}
            {selectedContract.symbol} @ {selectedContract.strike} {selectedContract.optionRight} exp {selectedContract.expiry}
          </p>
          <p>
            Prima original: {formatCurrency(selectedContract.entryPrice)}
          </p>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label className={labelClasses}>Fecha Cierre</label>
          <input type="date" className={inputClasses} value={closeDate} onChange={e => setCloseDate(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Precio Cierre</label>
          <input type="number" step="any" className={inputClasses} value={closePrice} onChange={e => setClosePrice(e.target.value)} />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label className={labelClasses}>Comisión</label>
          <input type="number" step="any" className={inputClasses} value={closeCommission} onChange={e => setCloseCommission(e.target.value)} />
        </div>
        <div>
          <label className={labelClasses}>Fees</label>
          <input type="number" step="any" className={inputClasses} value={closeFees} onChange={e => setCloseFees(e.target.value)} />
        </div>
      </div>

      <div>
        <label className={labelClasses}>Notas</label>
        <textarea className={`${inputClasses} min-h-[80px]`} value={closeNotes} onChange={e => setCloseNotes(e.target.value)} />
      </div>

      {status ? <p className="text-sm text-emerald-400">{status}</p> : null}
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}

      <button
        type="submit"
        disabled={loading}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Cerrar Contrato
      </button>
    </form>
  );
}

function BuyWriteForm({
  profile,
  accounts,
  defaultAccount,
  instruments,
  onSuccess,
  onRequestInstrumentCreation,
}: BaseFormProps) {
  const [accountCode, setAccountCode] = useState(defaultAccount ?? accounts[0]?.value ?? '');
  const [instrument, setInstrument] = useState<Instrument | null>(null);

  // Stock Leg
  const [stockQuantity, setStockQuantity] = useState('100');
  const [stockPrice, setStockPrice] = useState('');
  const [tradeDate, setTradeDate] = useState(today);
  const [stockCommission, setStockCommission] = useState('');
  const [stockFees, setStockFees] = useState('');

  // Option Leg
  // optionSymbol is now auto-generated
  const [strike, setStrike] = useState('');
  const [expiry, setExpiry] = useState('');
  const [contracts, setContracts] = useState('1');
  const [multiplier, setMultiplier] = useState('100');
  const [entryPrice, setEntryPrice] = useState(''); // Premium
  const [optionCommission, setOptionCommission] = useState('');
  const [optionFees, setOptionFees] = useState('');

  // Shared / Other
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!instrument || !accountCode || !stockQuantity || !stockPrice || !strike || !expiry || !entryPrice) {
      setError('Completa todos los campos requeridos.');
      return;
    }

    setLoading(true);
    setStatus(null);
    setError(null);

    try {
      const generatedOptionSymbol = generateOCCSymbol(instrument.symbol, expiry, 'C', Number(strike));

      await createBuyWrite({
        stock: {
          profile,
          accountCode,
          symbol: instrument.symbol,
          quantity: Number(stockQuantity),
          price: Number(stockPrice),
          tradeDate,
          currency: instrument.currency,
          manual: true,
          commission: Number(stockCommission || 0),
          fees: Number(stockFees || 0),
          notes: notes ? `[Buy-Write Stock] ${notes}` : 'Buy-Write Stock Leg',
        },
        option: {
          profile,
          accountCode,
          symbol: instrument.symbol,
          optionSymbol: generatedOptionSymbol,
          strike: Number(strike),
          expiry,
          optionRight: 'C', // Covered Call is typically a Call
          contracts: Number(contracts),
          multiplier: Number(multiplier),
          entryPrice: Number(entryPrice),
          premiumDate: tradeDate,
          manual: true,
          commission: Number(optionCommission || 0),
          fees: Number(optionFees || 0),
          notes: notes ? `[Buy-Write Option] ${notes}` : 'Buy-Write Option Leg',
        },
      });
      setStatus('Estrategia Buy-Write registrada.');
      await onSuccess();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al registrar Buy-Write.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-3 md:grid-cols-2">
        <AccountSelect accounts={accounts} value={accountCode} onChange={setAccountCode} />
        <InstrumentSelect
          instruments={instruments}
          value={instrument?.id ?? null}
          onChange={inst => setInstrument(inst)}
          onCreateNew={() => onRequestInstrumentCreation(setInstrument)}
        />
      </div>

      <div className="rounded-2xl border border-border/40 bg-background/20 p-4">
        <h3 className="mb-3 text-sm font-semibold text-primary">Leg 1: Compra de Acciones</h3>
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <label className={labelClasses}>Fecha</label>
            <input type="date" className={inputClasses} value={tradeDate} onChange={e => setTradeDate(e.target.value)} />
          </div>
          <div>
            <label className={labelClasses}>Cantidad</label>
            <input type="number" min="1" className={inputClasses} value={stockQuantity} onChange={e => setStockQuantity(e.target.value)} />
          </div>
          <div>
            <label className={labelClasses}>Precio Compra</label>
            <input type="number" step="any" className={inputClasses} value={stockPrice} onChange={e => setStockPrice(e.target.value)} />
          </div>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div>
            <label className={labelClasses}>Comisión</label>
            <input type="number" step="any" className={inputClasses} value={stockCommission} onChange={e => setStockCommission(e.target.value)} />
          </div>
          <div>
            <label className={labelClasses}>Fees</label>
            <input type="number" step="any" className={inputClasses} value={stockFees} onChange={e => setStockFees(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border/40 bg-background/20 p-4">
        <h3 className="mb-3 text-sm font-semibold text-amber-400">Leg 2: Venta de Call (Covered)</h3>
        <div className="grid gap-3 md:grid-cols-3">
          {/* Option Symbol input removed */}
          <div>
            <label className={labelClasses}>Strike</label>
            <input type="number" step="any" className={inputClasses} value={strike} onChange={e => setStrike(e.target.value)} />
          </div>
          <div>
            <label className={labelClasses}>Vencimiento</label>
            <input type="date" className={inputClasses} value={expiry} onChange={e => setExpiry(e.target.value)} />
          </div>
          <div>
            <label className={labelClasses}>Contratos</label>
            <input type="number" min="1" className={inputClasses} value={contracts} onChange={e => setContracts(e.target.value)} />
          </div>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <div>
            <label className={labelClasses}>Multiplicador</label>
            <input type="number" min="1" className={inputClasses} value={multiplier} onChange={e => setMultiplier(e.target.value)} />
          </div>
          <div>
            <label className={labelClasses}>Prima (Precio)</label>
            <input type="number" step="any" className={inputClasses} value={entryPrice} onChange={e => setEntryPrice(e.target.value)} />
          </div>
          <div>
            {/* Empty column for alignment or add something else */}
          </div>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div>
            <label className={labelClasses}>Comisión</label>
            <input type="number" step="any" className={inputClasses} value={optionCommission} onChange={e => setOptionCommission(e.target.value)} />
          </div>
          <div>
            <label className={labelClasses}>Fees</label>
            <input type="number" step="any" className={inputClasses} value={optionFees} onChange={e => setOptionFees(e.target.value)} />
          </div>
        </div>
      </div>

      <div>
        <label className={labelClasses}>Notas Generales</label>
        <textarea className={`${inputClasses} min-h-[60px]`} value={notes} onChange={e => setNotes(e.target.value)} />
      </div>

      {status ? <p className="text-sm text-emerald-400">{status}</p> : null}
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}

      <button
        type="submit"
        disabled={loading}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Registrar Buy-Write
      </button>
    </form>
  );
}
