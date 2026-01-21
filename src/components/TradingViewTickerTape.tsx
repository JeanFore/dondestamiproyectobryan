// src/components/TradingViewTickerTape.tsx
import React, { memo, useEffect, useRef } from "react";

type TvSymbol = { proName: string; title?: string };

type Props = {
  symbols?: TvSymbol[];
  colorTheme?: "light" | "dark";
  locale?: string;
  largeChartUrl?: string;
  isTransparent?: boolean;
  showSymbolLogo?: boolean;
  displayMode?: "regular" | "compact" | "adaptive";
  className?: string;
};

const DEFAULT_SYMBOLS: TvSymbol[] = [
  { proName: "NASDAQ:BITF", title: "BitFarms" },
  { proName: "AMEX:SPY", title: "SPY" },
  { proName: "NYSE:NU", title: "NU" },
  { proName: "NASDAQ:DNUT", title: "Kryspy Kremme" },
  { proName: "NASDAQ:JBLU", title: "Jet Blue" },
];

function TradingViewTickerTape({
  symbols = DEFAULT_SYMBOLS,
  colorTheme = "dark",
  locale = "en",
  largeChartUrl = "",
  isTransparent = false,
  showSymbolLogo = true,
  displayMode = "compact",
  className = "",
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Evitar correr en SSR y asegurar contenedor listo
    if (!containerRef.current || typeof window === "undefined") return;

    // Limpia contenido previo (por si el componente se re-monta)
    containerRef.current.innerHTML =
      '<div class="tradingview-widget-container__widget"></div>';

    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
    script.type = "text/javascript";
    script.async = true;

    const config = {
      symbols,
      colorTheme,
      locale,
      largeChartUrl,
      isTransparent,
      showSymbolLogo,
      displayMode,
    };

    script.innerHTML = JSON.stringify(config);
    containerRef.current.appendChild(script);

    // Cleanup: elimina el script y el contenido inyectado al desmontar
    return () => {
      if (!containerRef.current) return;
      containerRef.current.innerHTML = "";
    };
  }, [
    symbols,
    colorTheme,
    locale,
    largeChartUrl,
    isTransparent,
    showSymbolLogo,
    displayMode,
  ]);

  return (
    <div
      className={`tradingview-widget-container ${className}`}
      ref={containerRef}
    >
      <div className="tradingview-widget-copyright">
        <a
          href="https://www.tradingview.com/markets/"
          rel="noopener nofollow"
          target="_blank"
        >
          <span className="blue-text">Ticker tape</span>
        </a>
        <span className="trademark"> by TradingView</span>
      </div>
    </div>
  );
}

export default memo(TradingViewTickerTape);
