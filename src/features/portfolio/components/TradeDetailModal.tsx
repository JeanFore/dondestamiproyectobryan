import { X, Calendar, DollarSign, Tag, FileText, ArrowRightLeft } from 'lucide-react';
import { createPortal } from 'react-dom';
import type { PortfolioPosition } from '../services/portfolio.api';
import { formatCurrency, formatDate } from '../utils/formatting';

type TradeDetailModalProps = {
  open: boolean;
  onClose: () => void;
  position: PortfolioPosition | null;
};

// Componente para una fila de detalle simple
const DetailRow = ({ label, value, icon: Icon }: { label: string; value: string; icon: React.ElementType }) => (
  <div className="flex items-center gap-3 border-b border-white/5 py-2">
    <Icon className="h-4 w-4 text-gray-500" />
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{label}</p>
      <p className="text-sm font-medium text-white">{value}</p>
    </div>
  </div>
);

export default function TradeDetailModal({ open, onClose, position }: TradeDetailModalProps) {
  const tradeDateFormatted = formatDate(position?.tradeDate ?? null);
  const premiumDateFormatted = formatDate(position?.premiumDate ?? null);
  const expiryDateFormatted = formatDate(position?.optionExpiry ?? null);
  
  if (!open || !position) return null;

  const isOption = position.assetType === 'OPT';
  const currency = position.currency;

  return createPortal( // <-- ¡Aquí inicia la llamada!
    <div
      onClick={onClose}
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/70 backdrop-blur-sm transition-opacity"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-gray-950/95 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h2 className="text-xl font-bold text-white">Detalle de Operación</h2>
            <p className="text-sm text-gray-400">
              {position.symbol} - {position.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content - Scrollable Body */}
        <div className="max-h-[80vh] overflow-y-auto p-6 space-y-6">
          
          {/* SECCIÓN 1: Información Principal */}
          <div className="grid grid-cols-2 gap-4">
            <DetailRow label="Cuenta" value={position.accountCode} icon={Tag} />
            <DetailRow label="Fecha" value={tradeDateFormatted} icon={Calendar} />
            
            <DetailRow label="Tipo de Activo" value={position.assetType} icon={Tag} />
            <DetailRow label="Cantidad" value={position.quantity?.toFixed(2) ?? '-'} icon={Tag} />

            {/* Valor de Compra (Inflow/Outflow) */}
            <DetailRow 
                label={position.purchaseValue > 0 ? "Valor (Inflow)" : "Valor (Outflow)"} 
                value={formatCurrency(position.purchaseValue, currency)} 
                icon={DollarSign} 
            />
          </div>

          {/* SECCIÓN 2: Detalles de Opciones y Primas */}
          {(isOption || position.premiumReceived !== null) && (
            <div className="border-t border-white/10 pt-4 space-y-3">
              <h3 className="text-base font-semibold text-white">Primas y Contrato</h3>
              <div className="grid grid-cols-2 gap-4">
                
                {/* Detalles de Prima */}
                <DetailRow 
                    label="Prima Recibida" 
                    value={formatCurrency(position.premiumReceived ?? 0, currency)} 
                    icon={DollarSign} 
                />
                <DetailRow 
                    label="Fecha Prima" 
                    value={premiumDateFormatted || '-'} 
                    icon={Calendar} 
                />

                {/* Detalles de Opciones */}
                {isOption && (
                    <>
                        <DetailRow label="Tipo Operación" value={position.opKind ?? 'N/A'} icon={ArrowRightLeft} />
                        <DetailRow label="Derecho / Vencimiento" value={`${position.optionRight ?? ''} | ${expiryDateFormatted}`} icon={Calendar} />
                        <DetailRow label="Strike" value={formatCurrency(position.entryStrike ?? 0, currency)} icon={DollarSign} />
                        <DetailRow label="Contratos / Multiplicador" value={`${position.contracts ?? 'N/A'} x ${position.optionMultiplier ?? 'N/A'}`} icon={Tag} />
                    </>
                )}
              </div>
            </div>
          )}

          {/* SECCIÓN 3: Costos y Notas */}
          <div className="border-t border-white/10 pt-4 space-y-3">
            <h3 className="text-base font-semibold text-white">Costos y Notas</h3>
            <div className="grid grid-cols-2 gap-4">
              <DetailRow label="Comisión" value={formatCurrency(position.commission, currency)} icon={DollarSign} />
              <DetailRow label="Fees" value={formatCurrency(position.fees, currency)} icon={DollarSign} />
            </div>

            {position.notes && (
              <div className="pt-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">Notas</p>
                <div className="rounded-lg bg-gray-900/50 p-3 text-sm text-gray-300">
                    <FileText className='h-4 w-4 inline mr-2 align-text-top text-gray-500' />
                    {position.notes}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body // <--- ¡ARGUMENTO FALTANTE!
  );
}