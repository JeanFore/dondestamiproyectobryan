import { apiClient } from '@/core/api/client';
import { env } from '@/core/config/env';

// --- Types ---

export interface StrikeGexData {
    strike: number;
    net_gex: number;      // Net Gamma Exposure ($)
    total_gamma: number;  // Total Gamma
    call_oi: number;      // Call Open Interest
    put_oi: number;       // Put Open Interest
}

export interface MaxPainData {
    strike: number;
    cash_value: number;   // Total Intrinsic Value at this strike
}

export interface SpyGreeksResponse {
    id: number;           // Snapshot ID
    symbol: string;
    spot_price: number;
    max_pain_strike: number;
    total_net_gex: number;
    created_at: string;   // ISO Timestamp
    strikes: StrikeGexData[];
    max_pain_data: MaxPainData[];
}

export interface OptionQuoteSnapshot {
    symbol: string;
    expiration: string;
    strike: number;
    right: "C" | "P";
    bid: number;
    ask: number;
    last: number;
    volume: number;
    open_interest: number;
    implied_volatility: number;
    greeks: {
        delta: number;
        gamma: number;
        vega: number;
        theta: number;
    }
}

export interface SpyPriceResponse {
    price: number;
    timestamp: string;
}

// --- API Client ---

const BASE_PATH = '/api/v1/greeks/spy';
const EDUCATIONAL_PATH = '/api/v1/greeks';

function getUrl(path: string) {
    const base = env.apiBaseUrl.replace(/\/+$/, '');
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${base}${normalizedPath}`;
}

export const fetchSpyExpirations = async (profile: string = 'mock'): Promise<string[]> => {
    const { data } = await apiClient.get<string[]>(getUrl(`${BASE_PATH}/expirations`), {
        params: { profile }
    });
    return data;
};

export const fetchSpySnapshot = async (maxStrikes: number = 30, expiration?: string, profile: string = 'mock'): Promise<SpyGreeksResponse> => {
    const params: any = { profile, max_strikes: maxStrikes };
    if (expiration) {
        params.expiration = expiration;
    }
    const { data } = await apiClient.get<SpyGreeksResponse>(getUrl(`${BASE_PATH}/snapshot`), {
        params
    });
    return data;
};

export const fetchSpyPrice = async (): Promise<SpyPriceResponse> => {
    const { data } = await apiClient.get<SpyPriceResponse>(getUrl(`${BASE_PATH}/price`), {
        params: { profile: 'mock' }
    });
    return data;
};

export const fetchSpyHistory = async (paramsOrLimit: number | { limit?: number; date?: string; interval?: string } = 100): Promise<SpyGreeksResponse[]> => {
    let params: any = {};
    if (typeof paramsOrLimit === 'number') {
        params = { limit: paramsOrLimit };
    } else {
        params = paramsOrLimit;
    }
    const { data } = await apiClient.get<SpyGreeksResponse[]>(getUrl(`${BASE_PATH}/history`), {
        params
    });
    return data;
};

export const fetchOptionDetails = async (expiration: string, strike: number, right: 'C' | 'P'): Promise<OptionQuoteSnapshot> => {
    const { data } = await apiClient.get<OptionQuoteSnapshot>(getUrl(`${BASE_PATH}/option`), {
        params: { expiration, strike, right }
    });
    return data;
};

export interface NetDriftPoint {
    timestamp: string;
    spot_price: number;
    call_value: number;
    put_value: number;
    call_volume: number;
    put_volume: number;
}

export const fetchSpyNetDrift = async (interval: string = '5min', limit: number = 20): Promise<NetDriftPoint[]> => {
    const { data } = await apiClient.get<NetDriftPoint[]>(getUrl(`${BASE_PATH}/net-drift`), {
        params: { interval, limit }
    });
    return data;
};

export interface MaxPainResponse {
    current_spot: number;
    max_pain_strike: number;
    curve_data: MaxPainData[];
}

export const fetchMaxPain = async (profile: string = 'mock'): Promise<MaxPainResponse> => {
    const { data } = await apiClient.get<MaxPainResponse>(getUrl(`${EDUCATIONAL_PATH}/max-pain`), {
        params: { profile }
    });
    return data;
};

export interface GlossaryTerm {
    term: string;
    definition: string;
    details: string[];
    example_mockup?: SpyGreeksResponse; // Optional, can embed specific data
}

export interface ChartExplanation {
    id: string; // e.g. "net_gex", "open_interest"
    title: string;
    description: string;
    how_to_read: string[];
    key_signals: string[];
}

export interface EducationalResponse {
    glossary: GlossaryTerm[];
    charts: ChartExplanation[];
    mock_data: SpyGreeksResponse;
}

import { MOCK_EDUCATIONAL_DATA } from './educationalData';

export const fetchEducationalData = async (): Promise<EducationalResponse> => {
    try {
        const { data } = await apiClient.get<EducationalResponse>(getUrl(`${EDUCATIONAL_PATH}/educational`));
        return data;
    } catch (error) {
        console.warn("Educational API not available, using mock data fallback.", error);
        return new Promise((resolve) => {
            setTimeout(() => resolve(MOCK_EDUCATIONAL_DATA), 500); // Simulate network delay
        });
    }
};
