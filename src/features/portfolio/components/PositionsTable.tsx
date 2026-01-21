import { useState, useMemo, Fragment } from 'react';
import { ChevronDown, ChevronRight, ChevronUp, ChevronsUpDown } from 'lucide-react';
import type { PortfolioPosition, PortfolioValuation } from '../services/portfolio.api';
import { formatCurrency, formatNumber, formatPercent, formatDate } from '../utils/formatting';
import TradeDetailModal from './TradeDetailModal';

// Tipo para la fila principal (Instrumento)
type InstrumentRowData = {
  id: number;
  symbol: string;
  name: string;
  shares: number;
  avgCost: number;
  marketPrice: number | null;
  marketValue: number | null;
  costBasis: number;
  unrealizedPnl: number | null;
  unrealizedPnlPercent: number | null;
  positions: PortfolioPosition[]; // Guardamos las posiciones aquí para el desplegable
};

type PositionsTableProps = {
  positionsByInstrument: {
    instrumentId: number;
    valuation: PortfolioValuation | undefined;
    positions: PortfolioPosition[];
  }[];
};

type SortConfig = {
  key: keyof Omit<InstrumentRowData, 'positions'>;
  direction: 'asc' | 'desc';
} | null;



export default function PositionsTable({ positionsByInstrument }: PositionsTableProps) {
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [selectedPosition, setSelectedPosition] = useState<PortfolioPosition | null>(null); // <-- NUEVO ESTADO
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false); // <-- NUEVO ESTADO

  // 1. Preparar datos
  const tableData: InstrumentRowData[] = useMemo(() => {
    return positionsByInstrument.map((group) => {
      const val = group.valuation;
      const pnl = val?.unrealizedPnlVsBasis ?? 0;
      const cost = val?.adjustedCostBasis ?? 1;

      return {
        id: group.instrumentId,
        symbol: val?.symbol ?? group.positions[0]?.symbol ?? '-',
        name: val?.name ?? group.positions[0]?.name ?? '-',
        shares: val?.shares ?? 0,
        avgCost: val?.avgBasisPerShare ?? 0,
        marketPrice: val?.lastPrice ?? null,
        marketValue: val?.marketValue ?? null,
        costBasis: val?.adjustedCostBasis ?? 0,
        unrealizedPnl: val?.unrealizedPnlVsBasis ?? null,
        unrealizedPnlPercent: cost !== 0 ? pnl / cost : 0,
        positions: group.positions,
      };
    });
  }, [positionsByInstrument]);

  // 2. Ordenamiento
  const sortedData = useMemo(() => {
    if (!sortConfig) return tableData;
    return [...tableData].sort((a, b) => {
      const aVal = a[sortConfig.key] ?? 0;
      const bVal = b[sortConfig.key] ?? 0;
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [tableData, sortConfig]);

  const handleSort = (key: keyof Omit<InstrumentRowData, 'positions'>) => {
    setSortConfig((current) =>
      current?.key === key && current.direction === 'asc'
        ? { key, direction: 'desc' }
        : { key, direction: 'asc' }
    );
  };

  const toggleRow = (id: number) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Helper para header ordenable
  const SortableHeader = ({ label, field, align = 'left' }: { label: string; field: keyof Omit<InstrumentRowData, 'positions'>; align?: 'left' | 'right' }) => (
    <th
      className={`cursor-pointer px-4 py-3 text-${align} text-xs font-medium uppercase tracking-wider text-gray-400 transition-colors hover:text-white select-none`}
      onClick={() => handleSort(field)}
    >
      <div className={`flex items-center gap-1 ${align === 'right' ? 'justify-end' : ''}`}>
        {label}
        <span className="inline-block">
          {sortConfig?.key === field ? (
            sortConfig.direction === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
          ) : (
            <ChevronsUpDown className="h-3 w-3 opacity-50" />
          )}
        </span>
      </div>
    </th>
  );

  return (
    // <--- INICIO DEL FRAGMENTO DE RETORNO (CORREGIDO) ---
    <Fragment>
      <div className="overflow-hidden rounded-xl border border-white/10 bg-gray-900/70 shadow-xl backdrop-blur-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-max table-auto border-collapse">
            {/* ... (THEAD) ... */}
            <tbody className="divide-y divide-white/5">
              {sortedData.map((row) => {
                const isExpanded = expandedRows.has(row.id);
                const pnlColor = (row.unrealizedPnl ?? 0) >= 0 ? 'text-emerald-400' : 'text-rose-400';

                return (
                  <Fragment key={row.id}>
                    {/* --- FILA PRINCIPAL (INSTRUMENTO) --- */}
                    <tr 
                      className={`transition-colors hover:bg-white/[0.04] cursor-pointer ${isExpanded ? 'bg-white/[0.02]' : ''}`}
                      onClick={() => toggleRow(row.id)}
                    >
                      {/* ... 9 celdas de resumen ... */}
                      <td className="px-4 py-4 text-gray-400">
                        {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-white">{row.symbol}</span>
                          <span className="text-xs text-gray-400 truncate max-w-[150px]" title={row.name}>{row.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right text-sm text-gray-300 font-medium">{formatNumber(row.shares)}</td>
                      <td className="px-4 py-4 text-right text-sm text-gray-300">{formatCurrency(row.avgCost)}</td>
                      <td className="px-4 py-4 text-right text-sm text-white font-medium">
                        {row.marketPrice ? formatCurrency(row.marketPrice) : '-'}
                      </td>
                      <td className="px-4 py-4 text-right text-sm text-white font-medium">
                        {row.marketValue ? formatCurrency(row.marketValue) : '-'}
                      </td>
                      <td className="px-4 py-4 text-right text-sm text-gray-300">{formatCurrency(row.costBasis)}</td>
                      <td className={`px-4 py-4 text-right text-sm font-semibold ${pnlColor}`}>
                        {row.unrealizedPnl ? formatCurrency(row.unrealizedPnl) : '-'}
                      </td>
                      <td className={`px-4 py-4 text-right text-sm font-semibold ${pnlColor}`}>
                        {row.unrealizedPnlPercent ? formatPercent(row.unrealizedPnlPercent) : '-'}
                      </td>
                      <td className="w-8 px-4 py-4"></td> {/* Celda vacía para alinear */}
                    </tr>

                    {/* --- FILA EXPANDIBLE (DETALLE DE OPERACIONES) --- */}
                    {isExpanded && (
                      <tr className="bg-black/30">
                        {/* El colSpan={10} es correcto ya que son 10 columnas en total */}
                        <td colSpan={10} className="px-4 py-3"> 
                          <div className="rounded-lg border border-white/5 overflow-hidden">
                            <table className="w-full text-xs">
                              <thead className="bg-black/20 text-gray-500 uppercase tracking-wider">
                                <tr>
                                  <th className="px-4 py-2 text-left">Fecha</th>
                                  <th className="px-4 py-2 text-left">Tipo</th>
                                  <th className="px-4 py-2 text-right">Cantidad</th>
                                  <th className="px-4 py-2 text-right">Precio</th>
                                  <th className="px-4 py-2 text-right">Valor</th>
                                  <th className="px-4 py-2 text-right">Comisión</th>
                                  <th className="w-8 px-4 py-2"></th> 
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5 text-gray-300">
                                {row.positions.map((pos) => (
                                  <tr 
                                    key={pos.id} 
                                    className="group cursor-pointer hover:bg-white/[0.04]"
                                    onClick={(e) => {
                                      e.stopPropagation(); 
                                      setSelectedPosition(pos);
                                      setIsTradeModalOpen(true);
                                    }}
                                  >
                                    <td className="px-4 py-2.5">{formatDate(pos.tradeDate)}</td>
                                    <td className="px-4 py-2.5">
                                      <div className="flex flex-wrap items-center gap-2 text-[0.65rem] uppercase tracking-wide text-muted-foreground">
                                        <span className="rounded-full border border-border/40 px-2 py-0.5">
                                          {pos.assetType}
                                        </span>
                                        {pos.optionRight ? (
                                          <span className="rounded-full border border-emerald-500/30 px-2 py-0.5 text-emerald-300">
                                            {pos.optionRight === 'C' ? 'Call' : 'Put'}
                                          </span>
                                        ) : null}
                                        {pos.opKind ? (
                                          <span className="rounded-full border border-sky-500/40 px-2 py-0.5 text-sky-300">
                                            {pos.opKind}
                                          </span>
                                        ) : null}
                                        {pos.optionExpiry ? (
                                          <span className="rounded-full border border-border/30 px-2 py-0.5">
                                            Exp: {formatDate(pos.optionExpiry)}
                                          </span>
                                        ) : null}
                                        {pos.contracts ? (
                                          <span className="rounded-full border border-border/30 px-2 py-0.5">
                                            {pos.contracts}c
                                          </span>
                                        ) : null}
                                        {pos.source?.toLowerCase().includes('assign') ? (
                                          <span className="rounded-full border border-amber-500/30 px-2 py-0.5 text-amber-300">
                                            Assigned
                                          </span>
                                        ) : null}
                                      </div>
                                    </td>
                                    <td className="px-4 py-2.5 text-right font-medium">
                                      {formatNumber(pos.quantity ?? 0)}
                                    </td>
                                    <td className="px-4 py-2.5 text-right">
                                      {formatCurrency(Math.abs(pos.purchaseValue / (pos.quantity || 1)))}
                                    </td>
                                    <td className="px-4 py-2.5 text-right text-white">
                                      {formatCurrency(pos.purchaseValue)}
                                    </td>
                                    <td className="px-4 py-2.5 text-right text-red-400/80">
                                      {formatCurrency(pos.commission)}
                                    </td>
                                    <td className="w-8 px-4 py-2.5 text-center">
                                       <ChevronRight className="h-3 w-3 inline text-sky-400 opacity-0 group-hover:opacity-100 transition" />
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* RENDERIZAR MODAL DE DETALLES DE LA OPERACIÓN (Hermano del div principal) */}
      <TradeDetailModal
        open={isTradeModalOpen}
        onClose={() => setIsTradeModalOpen(false)}
        position={selectedPosition}
      />
    </Fragment>
  );
}
