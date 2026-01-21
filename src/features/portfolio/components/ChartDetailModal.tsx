// En: src/features/portfolio/components/ChartDetailModal.tsx

import { useMemo, useState, useEffect, useRef } from 'react';
import {
  Bar,
  BarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';
import { X, TrendingUp, Landmark, PieChart as PieIcon, Globe, Layers, LineChart as LineChartIcon, ChevronDown } from 'lucide-react';
import type { PortfolioReportTotals, PortfolioValuation } from '../services/portfolio.api';
import { formatCurrency, formatPercent } from '../utils/formatting';

// --- Definición de tipos ---
type ChartType = 'pnl' | 'cost_base' | 'pie_allocation' | 'line_comparison_asset';
type ChartViewMode = 'global' | 'by_asset';

type ChartDetailModalProps = {
  open: boolean;
  onClose: () => void;
  data: PortfolioValuation[];
  reportTotals: PortfolioReportTotals | null;
  startingBalance: number;
};

type CustomTooltipProps = {
  active?: boolean;
  payload?: any[];
  label?: string | number;
};

const PIE_COLORS = ['#38bdf8', '#a78bfa', '#f87171', '#fbbf24', '#34d399', '#f472b6'];
const LINE_COLORS = {
  marketValue: '#38bdf8', // Azul
  costBase: '#f59e0b', // Naranja
  pnl: '#10b981', // Verde
};
// Colores para el Bar Chart Global
const GLOBAL_BAR_COLORS = {
  balance: '#a78bfa', // Morado
  costo: '#f59e0b',   // Naranja
  mercado: '#38bdf8', // Azul
};

// --- Componentes Internos ---

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (active && payload?.length) {
    return (
      <div className="rounded-xl border border-white/10 bg-gray-900/80 p-3 text-xs shadow-lg backdrop-blur-md">
        <p className="font-bold text-white">{label || payload[0].name}</p>
        
        {payload.map((entry, index) => (
          // ¡¡¡CORRECCIÓN DEL HIJUEPUTA TYPO!!!
          <p className="text-gray-400" key={`item-${index}`} style={{ color: entry.color || entry.fill }}>
            {entry.name}: {formatCurrency(entry.value)}
          </p> // <-- ANTES DECÍA </s pan>
        ))}

        {/* Revisa si 'percent' existe antes de mostrarlo */}
        {payload[0].payload.percent ? (
          <p className="text-gray-400">
            Alocación: {formatPercent(payload[0].payload.percent)}
          </p>
        ) : null}
      </div>
    );
  }
  return null;
}


function ChartToggleButton({
  icon: Icon,
  label,
  isActive,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-2 rounded-lg p-2 text-xs font-semibold transition-colors
                  ${
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                  }`}
    >
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </button>
  );
}

// Componente "helper" para el contenido del gráfico
function ChartContent({
  data,
  reportTotals,
  startingBalance,
}: Omit<ChartDetailModalProps, 'open' | 'onClose'>) {
  const [activeChart, setActiveChart] = useState<ChartType>('pnl');
  const [viewMode, setViewMode] = useState<ChartViewMode>('by_asset');
  
  // --- Estado y Ref para el dropdown personalizado ---
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Hook para cerrar el dropdown al hacer clic afuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);
  
  // --- DATOS PARA VISTA GLOBAL (COMPARATIVA EN BARRAS) ---
  const globalChartData = useMemo(() => {
    if (!reportTotals) return [];
    return [
      { 
        name: 'Global', // Un solo punto en el eje X
        'Balance Inicial': startingBalance,
        'Costo Base Total': reportTotals.bookValueTotal,
        'Valor Mercado Total': reportTotals.marketValueTotal,
        // P/L se mostrará con una ReferenceLine
      },
    ];
  }, [reportTotals, startingBalance]);

  // --- DATOS PARA VISTA POR ACTIVO ---
  const assetChartData = useMemo(() => {
    const totalMarketValue =
      reportTotals?.marketValueTotal ??
      data.reduce((sum, item) => sum + (item.marketValue ?? 0), 0);

    return data.map((item, index) => ({
      ...item,
      percent: (item.marketValue ?? 0) / (totalMarketValue || 1),
      pieFill: PIE_COLORS[index % PIE_COLORS.length],
    }));
  }, [data, reportTotals]);

  // Sincroniza los gráficos con el modo de vista
  useEffect(() => {
    // Si cambias a Global, resetea a un gráfico válido para global
    if (viewMode === 'global') {
      setActiveChart('pnl'); // 'pnl' ahora es el gráfico de barras comparativo
    }
  }, [viewMode]);

  // Determina el título
  let chartTitle = '';
  if (viewMode === 'global') {
    chartTitle = 'Comparativa Global'; // Un solo título para la vista global
  } else {
    // Títulos para la vista "Por Activo"
    switch (activeChart) {
      case 'pnl': chartTitle = 'P/L No Realizado por Activo'; break;
      case 'cost_base': chartTitle = 'Costo Base por Activo vs. Balance Inicial'; break;
      case 'pie_allocation': chartTitle = 'Alocación por Valor de Mercado'; break;
      case 'line_comparison_asset': chartTitle = 'Comparativa por Activo (Líneas)'; break;
    }
  }


  return (
    <>
      {/* Encabezado, Selectores y Toggles */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white">{chartTitle}</h2>
        
        <div className="mt-4 flex flex-col gap-4 sm:flex-row">
            
            {/* --- DROPDOWN PERSONALIZADO (ARREGLADO) --- */}
            <div className="relative flex-shrink-0 sm:w-1/3" ref={dropdownRef}>
              {/* 1. El botón que parece un input */}
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex h-10 w-full items-center justify-between rounded-xl border border-white/10 bg-gray-900/50 px-3 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <span>
                  {viewMode === 'by_asset' ? 'Vista por Activo' : 'Vista Global'}
                </span>
                <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* 2. El menú desplegable (ahora con estilos) */}
              {isOpen && (
                <div className="absolute top-full z-20 mt-1 w-full overflow-hidden rounded-xl border border-white/10 bg-gray-900 py-1 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('by_asset');
                      setIsOpen(false);
                    }}
                    className="block w-full px-3 py-2 text-left text-sm text-white transition-colors hover:bg-sky-600"
                  >
                    Vista por Activo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('global');
                      setIsOpen(false);
                    }}
                    className="block w-full px-3 py-2 text-left text-sm text-white transition-colors hover:bg-sky-600"
                  >
                    Vista Global
                  </button>
                </div>
              )}
            </div>
            {/* --- FIN DEL DROPDOWN PERSONALIZADO --- */}
            
            {/* Botones de filtro de gráfico (solo si es por activo) */}
            {viewMode === 'by_asset' && (
              <div className="flex flex-1 gap-2 rounded-xl bg-gray-900/50 p-1">
                <ChartToggleButton
                    label="P/L"
                    icon={TrendingUp}
                    isActive={activeChart === 'pnl'}
                    onClick={() => setActiveChart('pnl')}
                />
                <ChartToggleButton
                    label="Costo"
                    icon={Landmark}
                    isActive={activeChart === 'cost_base'}
                    onClick={() => setActiveChart('cost_base')}
                />
                <ChartToggleButton
                  label="Alocación"
                  icon={PieIcon}
                  isActive={activeChart === 'pie_allocation'}
                  onClick={() => setActiveChart('pie_allocation')}
                />
                <ChartToggleButton
                  label="Líneas"
                  icon={LineChartIcon}
                  isActive={activeChart === 'line_comparison_asset'}
                  onClick={() => setActiveChart('line_comparison_asset')}
                />
              </div>
            )}
        </div>
      </div>

      {/* Área del Gráfico */}
      <div className="h-80 w-full pr-4">
        <ResponsiveContainer width="100%" height="100%">
          <>
            {/* --- VISTA GLOBAL (GRÁFICO DE BARRAS COMPARATIVO) --- */}
            {viewMode === 'global' && (
              <BarChart data={globalChartData} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} tickFormatter={value => formatCurrency(value)} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }} />
                
                {/* La Leyenda ahora SÍ funcionará automáticamente */}
                <Legend /> 

                {/* Las barras para Balance, Costo y Mercado */}
                <Bar dataKey="Balance Inicial" fill={GLOBAL_BAR_COLORS.balance} radius={[4, 4, 0, 0]} />
                <Bar dataKey="Costo Base Total" fill={GLOBAL_BAR_COLORS.costo} radius={[4, 4, 0, 0]} />
                <Bar dataKey="Valor Mercado Total" fill={GLOBAL_BAR_COLORS.mercado} radius={[4, 4, 0, 0]} />
                
                {/* La línea de P/L */}
                <ReferenceLine 
                  y={reportTotals?.unrealizedPnlTotalVsBasis ?? 0} 
                  stroke={LINE_COLORS.pnl} 
                  strokeDasharray="4 4"
                  strokeWidth={2}
                />
                
                {/* Dummy Line para que P/L aparezca en la leyenda */}
                <Line 
                  type="monotone" 
                  dataKey="pnl" // un datakey que no existe
                  name="P/L No Realizado" 
                  stroke={LINE_COLORS.pnl} 
                  strokeDasharray="4 4" 
                  strokeWidth={2}
                  dot={false}
                  activeDot={false}
                />
              </BarChart>
            )}

            {/* --- VISTA POR ACTIVO (GRÁFICOS MÚLTIPLES) --- */}
            {viewMode === 'by_asset' && activeChart === 'pnl' && (
              <BarChart data={assetChartData} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
                <XAxis dataKey="symbol" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} tickFormatter={value => formatCurrency(value)} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }} />
                <ReferenceLine y={0} stroke="#6b7280" strokeDasharray="4 4" />
                <Bar dataKey="unrealizedPnlVsBasis" name="P/L No Realizado" radius={[4, 4, 0, 0]}>
                  {assetChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={(entry.unrealizedPnlVsBasis ?? 0) >= 0 ? '#10b981' : '#f43f5e'} />
                  ))}
                </Bar>
              </BarChart>
            )}

            {viewMode === 'by_asset' && activeChart === 'cost_base' && (
              <BarChart data={assetChartData} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
                <XAxis dataKey="symbol" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} tickFormatter={value => formatCurrency(value)} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }} />
                <ReferenceLine y={startingBalance} stroke="#f59e0b" strokeDasharray="4 4" strokeWidth={2} />
                <Bar dataKey="adjustedCostBasis" name="Costo Base" fill="#a78bfa" radius={[4, 4, 0, 0]} />
              </BarChart>
            )}

            {viewMode === 'by_asset' && activeChart === 'pie_allocation' && (
              <PieChart>
                <Tooltip content={<CustomTooltip />} />
                <Pie
                  data={assetChartData.filter(d => (d.marketValue ?? 0) > 0)}
                  dataKey="marketValue"
                  nameKey="symbol"
                  cx="50%"
                  cy="50%"
                  outerRadius={110}
                  fill="#8884d8"
                >
                  {assetChartData.map((entry, index) => (
                    // ¡CORRECCIÓN DEL ERROR 'pieFill'!
                    <Cell key={`cell-${index}`} fill={(entry as any).pieFill} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            )}

            {viewMode === 'by_asset' && activeChart === 'line_comparison_asset' && (
                <LineChart data={assetChartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="symbol" stroke="#6b7280" fontSize={12} />
                  <YAxis yAxisId="left" orientation="left" stroke={LINE_COLORS.marketValue} fontSize={12} tickFormatter={value => formatCurrency(value)} />
                  <YAxis yAxisId="right" orientation="right" stroke={LINE_COLORS.pnl} fontSize={12} tickFormatter={value => formatCurrency(value)} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="marketValue" name="Valor de Mercado" stroke={LINE_COLORS.marketValue} strokeWidth={2} activeDot={{ r: 6 }} />
                  <Line yAxisId="left" type="monotone" dataKey="adjustedCostBasis" name="Costo Base" stroke={LINE_COLORS.costBase} strokeWidth={2} activeDot={{ r: 6 }} />
                  <Line yAxisId="right" type="monotone" dataKey="unrealizedPnlVsBasis" name="P/L" stroke={LINE_COLORS.pnl} strokeWidth={2} activeDot={{ r: 6 }} />
                </LineChart>
            )}
          </>
        </ResponsiveContainer>
      </div>
    </>
  );
}

// --- Componente Principal del Modal ---

export default function ChartDetailModal(props: ChartDetailModalProps) {
  const { open, onClose } = props;
  
  // Arreglo para el bug de recharts:
  const [shouldRenderChart, setShouldRenderChart] = useState(false);

  useEffect(() => {
    if (open) {
      // Da tiempo a la animación de 'scale' para que empiece
      const timer = setTimeout(() => {
        setShouldRenderChart(true);
      }, 150);
      return () => clearTimeout(timer);
    } else {
      setShouldRenderChart(false);
    }
  }, [open]);

  return (
    // Backdrop
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm
                  transition-opacity duration-300 ease-in-out
                  ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
    >
      {/* Contenedor del Modal */}
      <div
        onClick={e => e.stopPropagation()}
        className={`relative w-full max-w-4xl rounded-3xl border border-white/10 bg-gray-900/80 shadow-2xl
                    transition-all duration-300 ease-in-out
                    ${open ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
      >
        {/* Botón de Cerrar */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-20 rounded-full p-2 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Contenido */}
        <div className="p-6 pt-8">
          
          {/* ¡AQUÍ ESTÁ LA CORRECCIÓN PARA EL GRÁFICO EN BLANCO! */}
          {shouldRenderChart ? (
            <ChartContent {...props} />
          ) : (
            // Muestra un placeholder del mismo tamaño mientras se anima
            <div className="h-[424px] w-full pr-4" />
          )}

        </div>
      </div>
    </div>
  );
}