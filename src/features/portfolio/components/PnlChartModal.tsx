// En: src/features/portfolio/components/PnlChartModal.tsx

import { useMemo, useState, useEffect, useRef } from 'react';
import {
  Bar,
  BarChart,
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
import { X, TrendingUp, Landmark, PieChart as PieIcon, LineChart as LineChartIcon, BarChart2 } from 'lucide-react';
import type { PortfolioReportTotals, PortfolioValuation } from '../services/portfolio.api';
import { formatCurrency, formatPercent } from '../utils/formatting';

// --- Definición de tipos ---
type ChartType = 'line' | 'bar' | 'pie'; // Tipos de gráfico para este modal

type PnlChartModalProps = {
  open: boolean;
  onClose: () => void;
  data: PortfolioValuation[]; // Los items
  reportTotals: PortfolioReportTotals | null; // Los totales
  startingBalance: number; // El balance inicial FILTRADO
};

type CustomTooltipProps = {
  active?: boolean;
  payload?: any[];
  label?: string | number;
};

// --- Colores ---
const PIE_COLORS = ['#38bdf8', '#a78bfa', '#f87171', '#fbbf24', '#34d399', '#f472b6'];
const LINE_COLORS = {
  costBase: '#f59e0b', // Naranja
  balance: '#a78bfa', // Morado
  pnl: '#10b981', // Verde
};

// --- Componentes Internos ---

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (active && payload?.length) {
    return (
      <div className="rounded-xl border border-white/10 bg-gray-900/80 p-3 text-xs shadow-lg backdrop-blur-md">
        <p className="font-bold text-white">{label || payload[0].name}</p>
        
        {payload.map((entry, index) => (
          // ¡¡¡CORRECCIÓN DEL HIJUEPUTA TYPO!!!
          <p key={`item-${index}`} style={{ color: entry.color || entry.fill }}>
            {entry.name}: {formatCurrency(entry.value)}
          </p> // <-- ANTES DECÍA </s pan>
        ))}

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

// --- NUEVA FUNCIÓN para la etiqueta del Pie Chart ---
const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  // No mostrar la etiqueta si el porcentaje es muy pequeño
  if (percent < 0.03) {
    return null;
  }
  
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight="bold">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};


// Componente "helper" para el contenido del gráfico
function ChartContent({
  data,
  reportTotals,
  startingBalance,
}: Omit<PnlChartModalProps, 'open' | 'onClose'>) {
  
  const [activeChart, setActiveChart] = useState<ChartType>('line'); // Inicia en Líneas

  // --- ¡¡AQUÍ ESTÁ LA CORRECCIÓN DEL BUG DE CÁLCULO!! ---
  const { chartData, totalAbsolutePnl } = useMemo(() => {
    const totalCostBase = reportTotals?.bookValueTotal || 1;
    
    // 1. PRIMERA PASADA: Calcular el total absoluto de P/L
    let totalPnl = 0;
    data.forEach(item => {
      totalPnl += Math.abs(item.unrealizedPnlVsBasis ?? 0);
    });

    // 2. SEGUNDA PASADA: Mapear los datos
    const mappedData = data.map((item, index) => {
      const pnl = item.unrealizedPnlVsBasis ?? 0;
      const costWeight = (item.adjustedCostBasis ?? 0) / totalCostBase;
      const allocatedStartingBalance = costWeight * startingBalance;

      return {
        // Datos para Líneas y Barras
        symbol: item.symbol,
        pnl: pnl,
        costBase: item.adjustedCostBasis,
        balance: allocatedStartingBalance,
        
        name: item.symbol,
        value: Math.abs(pnl), // Valor para el Pie (P/L absoluto)
        percent: Math.abs(pnl) / (totalPnl || 1), // Porcentaje AHORA SÍ ES CORRECTO
        pieFill: PIE_COLORS[index % PIE_COLORS.length],
      };
    });

    // Devuelve el total correcto
    return { chartData: mappedData, totalAbsolutePnl: totalPnl };
  }, [data, reportTotals, startingBalance]);
  // --- FIN DE LA CORRECCIÓN ---


  // --- ARREGLO DEL TÍTULO ---
  let chartTitle = '';
  switch (activeChart) {
    case 'line':
      chartTitle = 'Comparativa: P/L vs. Costo Base vs. Balance Inicial';
      break;
    case 'bar':
      chartTitle = 'Comparativa: P/L vs. Costo Base vs. Balance Inicial';
      break;
    case 'pie':
      chartTitle = 'Alocación de P/L por Activo'; // Título correcto
      break;
  }

  return (
    <>
      {/* Encabezado y Toggles */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white">{chartTitle}</h2>
        
        <div className="mt-4 flex flex-col gap-4 sm:flex-row">
            {/* Botones de filtro de gráfico */}
            <div className="flex flex-1 gap-2 rounded-xl bg-gray-900/50 p-1">
              <ChartToggleButton
                  label="Líneas"
                  icon={LineChartIcon}
                  isActive={activeChart === 'line'}
                  onClick={() => setActiveChart('line')}
              />
              <ChartToggleButton
                  label="Barras"
                  icon={BarChart2}
                  isActive={activeChart === 'bar'}
                  onClick={() => setActiveChart('bar')}
              />
              <ChartToggleButton
                label="Alocación P/L"
                icon={PieIcon}
                isActive={activeChart === 'pie'}
                onClick={() => setActiveChart('pie')}
              />
            </div>
        </div>
      </div>

      {/* Área del Gráfico */}
      <div className="h-90 w-full rounded-3xl border border-white/10 bg-gray-900/80 p-4 pr-4 shadow-inner">
        <ResponsiveContainer width="100%" height="100%">
          <>
            {/* --- Gráfico 1: LÍNEAS CURVAS CON EJE DUAL --- */}
            {activeChart === 'line' && (
                <LineChart data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="symbol" stroke="#6b7280" fontSize={12} />
                  <YAxis yAxisId="left" orientation="left" stroke={LINE_COLORS.costBase} fontSize={12} tickFormatter={value => formatCurrency(value)} />
                  <YAxis yAxisId="right" orientation="right" stroke={LINE_COLORS.pnl} fontSize={12} tickFormatter={value => formatCurrency(value)} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="costBase" name="Costo Base" stroke={LINE_COLORS.costBase} strokeWidth={2} activeDot={{ r: 6 }} />
                  <Line yAxisId="left" type="monotone" dataKey="balance" name="Balance Inicial (Asignado)" stroke={LINE_COLORS.balance} strokeWidth={2} activeDot={{ r: 6 }} />
                  <Line yAxisId="right" type="monotone" dataKey="pnl" name="P/L" stroke={LINE_COLORS.pnl} strokeWidth={2} activeDot={{ r: 6 }} />
                </LineChart>
            )}

            {/* --- Gráfico 2: BARRAS CON EJE DUAL --- */}
            {activeChart === 'bar' && (
              <BarChart data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="symbol" stroke="#6b7280" fontSize={12} />
                <YAxis yAxisId="left" orientation="left" stroke={LINE_COLORS.costBase} fontSize={12} tickFormatter={value => formatCurrency(value)} />
                <YAxis yAxisId="right" orientation="right" stroke={LINE_COLORS.pnl} fontSize={12} tickFormatter={value => formatCurrency(value)} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar yAxisId="left" dataKey="costBase" name="Costo Base" fill={LINE_COLORS.costBase} radius={[4, 4, 0, 0]} />
                <Bar yAxisId="left" dataKey="balance" name="Balance Inicial (Asignado)" fill={LINE_COLORS.balance} radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="pnl" name="P/L" fill={LINE_COLORS.pnl} radius={[4, 4, 0, 0]} />
              </BarChart>
            )}

            {/* --- Gráfico 3: DONUT (Alocación de P/L) --- */}
            {activeChart === 'pie' && (
              <PieChart>
                <Tooltip content={<CustomTooltip />} />
                <Pie
                  data={chartData.filter(d => d.pnl !== 0)}
                  dataKey="value" // P/L absoluto
                  nameKey="symbol"
                  cx="50%"
                  cy="50%"
                  innerRadius={70} // <--- ESTO LO HACE UN DONUT
                  outerRadius={110}
                  fill="#8884d8"
                  paddingAngle={2}
                  labelLine={false}
                  label={renderCustomizedLabel} // <--- MUESTRA PORCENTAJES
                >
                  {chartData.filter(d => d.pnl !== 0).map((entry, index) => (
                    // ¡CORRECCIÓN DEL ERROR 'pieFill'!
                    <Cell key={`cell-${index}`} fill={(entry as any).pieFill} />
                  ))}
                </Pie>
                <Legend />
                {/* --- Texto en el centro del Donut --- */}
                <text x="50%" y="45%" textAnchor="middle" dominantBaseline="middle" className="fill-gray-400 text-xs">
                  P/L Total (Abs.)
                </text>
                <text x="50%" y="55%" textAnchor="middle" dominantBaseline="middle" className="fill-white text-2xl font-bold">
                  {/* ¡¡¡AHORA MOSTRARÁ EL VALOR CORRECTO!!! */}
                  {formatCurrency(totalAbsolutePnl)}
                </text>
              </PieChart>
            )}
          </>
        </ResponsiveContainer>
      </div>
    </>
  );
}

export function PnlChartPanel(props: Omit<PnlChartModalProps, 'open' | 'onClose'>) {
  return <ChartContent {...props} />;
}

// --- Componente Principal del Modal ---

export default function PnlChartModal(props: PnlChartModalProps) {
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
