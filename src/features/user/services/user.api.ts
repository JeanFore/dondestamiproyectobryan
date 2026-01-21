import { apiClient } from '@/core/api/client';
import { endpoints } from '@/core/api/endpoints';

export type UserProfile = {
    risk_level: 'low' | 'medium' | 'high';
    instruments: string[];
    trading_styles: string[];
    net_worth: number;
    objectives: string;
    experience_years: number;
    leverage_preference: 'low' | 'moderate' | 'high';
};

export async function updateUserProfile(payload: UserProfile): Promise<UserProfile> {
    const { data } = await apiClient.post<UserProfile>(endpoints.users.profile(), payload);
    return data;
}

export async function fetchUserProfile(): Promise<UserProfile> {
    // Assuming GET /users/profile exists or using the same endpoint
    // If not, we might need to rely on what's returned from auth/me or a separate GET endpoint
    // For now, let's assume POST returns the updated profile and we might need a GET later.
    // Based on the user request, they only showed a CURL for POST.
    // I'll add a GET just in case it follows REST patterns, or we can use the POST to "upsert" and return current.
    const { data } = await apiClient.get<UserProfile>(endpoints.users.profile());
    return data;
}

export type UserRecommendations = {
    user_id: number;
    risk_level: string;
    capital_bucket: string;
    net_worth_used: number;
    live_balance_used: number;
    instrument_suggestions: string[];
    style_suggestions: string[];
    leverage_hint: string;
    position_sizing_hint: string;
    notes: string[];
};

export async function fetchUserRecommendations(): Promise<UserRecommendations> {
    const { data } = await apiClient.get<UserRecommendations>(endpoints.users.recommendations());
    return data;
}
