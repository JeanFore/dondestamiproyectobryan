import { X, ChevronRight } from 'lucide-react'; // Importamos ChevronRight
import { createPortal } from 'react-dom';
import { useState } from 'react'; // Necesitamos useState
import type { PortfolioPosition, PortfolioValuation } from '../services/portfolio.api';
import { formatCurrency, formatDate, formatNumber } from '../utils/formatting';
import TradeDetailModal from './TradeDetailModal'; // <-- IMPORTAR EL MODAL DE DETALLE

type PositionDetailsModalProps = {
  open: boolean;
  onClose: () => void;
  valuation: PortfolioValuation | undefined;
  positions: PortfolioPosition[];
};

export default function PositionDetailsModal({ open, onClose, valuation, positions }: PositionDetailsModalProps) {
  // --- NUEVOS ESTADOS PARA EL MODAL ANIDADO ---
  const [selectedPosition, setSelectedPosition] = useState<PortfolioPosition | null>(null);
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  // ---------------------------------------------
  
  if (!open) return null;

  const symbol = valuation?.symbol ?? positions[0]?.symbol ?? 'N/A';
  const name = valuation?.name ?? positions[0]?.name ?? 'Instrumento';
  
  // Handlers para el modal anidado
  const openTradeModal = (pos: PortfolioPosition) => {
    setSelectedPosition(pos);
    setIsTradeModalOpen(true);
  };
  const closeTradeModal = () => {
    setIsTradeModalOpen(false);
    setSelectedPosition(null);
  };

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-gray-900/95 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h2 className="text-xl font-bold text-white">{symbol}</h2>
            <p className="text-sm text-gray-400">{name}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content (Table) */}
        <div className="max-h-[60vh] overflow-y-auto p-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3 text-right">Cantidad</th>
                <th className="px-4 py-3 text-right">Precio</th>
                <th className="px-4 py-3 text-right">Valor Total</th>
                <th className="px-4 py-3 text-right">Comisión</th>
                <th className="w-8 px-4 py-3"></th> {/* Columna de Detalle */}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {positions.map((pos) => (
                <tr 
                  key={pos.id} 
                  className="group cursor-pointer hover:bg-white/[0.04]"
                  onClick={() => openTradeModal(pos)} // <--- CONEXIÓN AQUÍ
                >
                  <td className="px-4 py-3 text-gray-300">{formatDate(pos.tradeDate)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium
                        ${pos.assetType === 'STK' ? 'bg-blue-400/10 text-blue-400' : 
                          pos.assetType === 'OPT' ? 'bg-purple-400/10 text-purple-400' : 
                          'bg-gray-400/10 text-gray-400'}`}
                    >
                      {pos.assetType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-white">
                    {formatNumber(pos.quantity ?? 0)}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-300">
                    {formatCurrency(Math.abs(pos.purchaseValue / (pos.quantity || 1)))}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-white">
                    {formatCurrency(pos.purchaseValue)}
                  </td>
                  <td className="px-4 py-3 text-right text-red-400">
                    {formatCurrency(pos.commission)}
                  </td>
                  <td className="px-4 py-3 text-center">
                     {/* Icono de detalle en la última columna */}
                     <ChevronRight className="h-4 w-4 inline text-sky-400 opacity-0 group-hover:opacity-100 transition" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <TradeDetailModal
              open={isTradeModalOpen}
              onClose={() => setIsTradeModalOpen(false)}
              position={selectedPosition}
            />
    </div>,
    document.body // El segundo argumento de createPortal es dónde renderizarlo
  );
}