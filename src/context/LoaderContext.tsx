import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';

interface LoaderContextType {
    isLoading: boolean;
    startLoading: (key: string) => void;
    stopLoading: (key: string) => void;
}

const LoaderContext = createContext<LoaderContextType | undefined>(undefined);

export function LoaderProvider({ children }: { children: ReactNode }) {
    const [activeLoaders, setActiveLoaders] = useState<Set<string>>(new Set());

    const startLoading = useCallback((key: string) => {
        setActiveLoaders(prev => {
            const newSet = new Set(prev);
            newSet.add(key);
            console.log('[LoaderContext] startLoading:', key, 'Active:', newSet.size);
            return newSet;
        });
    }, []);

    const stopLoading = useCallback((key: string) => {
        setActiveLoaders(prev => {
            const newSet = new Set(prev);
            newSet.delete(key);
            console.log('[LoaderContext] stopLoading:', key, 'Active:', newSet.size);
            return newSet;
        });
    }, []);

    const isLoading = activeLoaders.size > 0;

    return (
        <LoaderContext.Provider value={{ isLoading, startLoading, stopLoading }}>
            {children}
        </LoaderContext.Provider>
    );
}

export function useLoader() {
    const context = useContext(LoaderContext);
    if (context === undefined) {
        throw new Error('useLoader must be used within a LoaderProvider');
    }
    return context;
}
