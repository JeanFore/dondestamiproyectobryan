import { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { createInstrument, type CreateInstrumentPayload, type Instrument } from '../services/portfolio.api';

type CreateInstrumentModalProps = {
  open: boolean;
  onClose: () => void;
  onCreated: (instrument: Instrument) => void; // Callback con el instrumento creado
};

export default function CreateInstrumentModal({ open, onClose, onCreated }: CreateInstrumentModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<CreateInstrumentPayload>({
    symbol: '',
    name: '',
    type: 'STOCK',
    currency: 'USD',
  });

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const newInstrument = await createInstrument(form);
      onCreated(newInstrument);
      onClose();
      setForm({ symbol: '', name: '', type: 'STOCK', currency: 'USD' }); // Reset form
    } catch (err) {
      setError('Error al crear instrumento');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-gray-950 p-6 shadow-2xl">
        <button onClick={onClose} className="absolute right-4 top-4 text-gray-400 hover:text-white">
          <X className="h-5 w-5" />
        </button>
        
        <h2 className="text-xl font-bold text-white mb-6">Nuevo Instrumento</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-400">Símbolo</label>
            <input
              required
              value={form.symbol}
              onChange={e => setForm({ ...form, symbol: e.target.value.toUpperCase() })}
              className="h-12 w-full rounded-xl border border-white/10 bg-gray-900/50 px-4 text-sm text-white focus:border-primary/50 focus:outline-none focus:ring-0"
              placeholder="EJ: AAPL"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-400">Nombre</label>
            <input
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="h-12 w-full rounded-xl border border-white/10 bg-gray-900/50 px-4 text-sm text-white focus:border-primary/50 focus:outline-none focus:ring-0"
              placeholder="Apple Inc."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-400">Tipo</label>
                <select
                  value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value })}
                  className="h-12 w-full rounded-xl border border-white/10 bg-gray-900/50 px-4 text-sm text-white focus:border-primary/50 focus:outline-none focus:ring-0"
                >
                  <option value="STOCK">Acción (STOCK)</option>
                  <option value="CRYPTO">Cripto</option>
                  <option value="OPTION">Opción</option>
                  <option value="ETF">ETF</option>
                </select>
             </div>
             <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-400">Moneda</label>
                <input
                  required
                  value={form.currency}
                  onChange={e => setForm({ ...form, currency: e.target.value.toUpperCase() })}
                  className="h-12 w-full rounded-xl border border-white/10 bg-gray-900/50 px-4 text-sm text-white focus:border-primary/50 focus:outline-none focus:ring-0"
                />
             </div>
          </div>

          {error && <p className="text-sm text-rose-400">{error}</p>}

          <div className="pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Guardar Instrumento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}