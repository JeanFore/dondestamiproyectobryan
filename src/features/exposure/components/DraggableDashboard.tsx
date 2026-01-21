import { useMemo, ReactNode } from 'react';
import { Responsive, WidthProvider, Layout } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

const ResponsiveGridLayout = WidthProvider(Responsive);

interface DraggableDashboardProps {
    children: ReactNode;
    layout: Layout[];
    onLayoutChange: (layout: Layout[]) => void;
    className?: string;
}

export const DEFAULT_LAYOUT: Layout[] = [
    { i: 'netDrift', x: 0, y: 0, w: 12, h: 4 },
    { i: 'gexProfile', x: 0, y: 4, w: 8, h: 4 },
    { i: 'openInterest', x: 8, y: 4, w: 4, h: 4 },
    { i: 'intervalMap', x: 0, y: 8, w: 12, h: 4 },
    { i: 'maxPain', x: 0, y: 12, w: 12, h: 4 },
    { i: 'gexHeatmap', x: 0, y: 16, w: 12, h: 5 }
];

export default function DraggableDashboard({ children, layout, onLayoutChange, className }: DraggableDashboardProps) {
    // Basic screen breakpoints for responsiveness
    // lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0
    const breakpoints = { lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 };
    const cols = { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 };

    // We only manage the LG layout for now as primary, but allow RGL to handle others
    const layouts = useMemo(() => ({ lg: layout }), [layout]);

    const handleLayoutChange = (currentLayout: Layout[], allLayouts: any) => {
        // We are only interested in saving the current layout (lg usually)
        // In a more complex app, we might save allLayouts
        onLayoutChange(currentLayout);
    };

    return (
        <div className={className}>
            <style>{`
                .react-grid-placeholder {
                    background: rgba(139, 92, 246, 0.15) !important;
                    border: 1px dashed rgba(139, 92, 246, 0.5) !important;
                    border-radius: 0.75rem !important;
                    opacity: 1 !important;
                    box-shadow: 0 0 15px rgba(139, 92, 246, 0.2);
                    backdrop-filter: blur(4px);
                    z-index: 0;
                }
                .react-grid-item.react-grid-placeholder {
                    background: rgba(139, 92, 246, 0.15) !important; 
                }
            `}</style>
            <ResponsiveGridLayout
                className="layout"
                layouts={layouts}
                breakpoints={breakpoints}
                cols={cols}
                rowHeight={80} // Base row height, height of items will be rowHeight * h + margin
                margin={[24, 24]} // [x, y] gap
                onLayoutChange={handleLayoutChange}
                draggableHandle=".drag-handle" // Optional: restrict drag to a handle
                isDraggable={true}
                isResizable={true}
                compactType="vertical" // Items float up
            >
                {children}
            </ResponsiveGridLayout>
        </div>
    );
}
