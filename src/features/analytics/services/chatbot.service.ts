import axios from 'axios';

const API_URL = 'http://localhost:8000/agents';

export type ChatResponse = {
    output?: string;
    response?: string;
    error?: string;
    chat_id?: number;
};

export type ChatSession = {
    id: number;
    created_at: string;
    is_active: boolean;
    first_message?: string; // Optional, if backend provides a preview
};

export type ChatMessage = {
    role: 'user' | 'assistant';
    content: string;
    timestamp?: string;
};

export async function sendChatPrompt(prompt: string, chatId?: number | null): Promise<ChatResponse> {
    try {
        const payload: any = { prompt };
        if (chatId) payload.chat_id = chatId;

        const response = await axios.post<ChatResponse>(`${API_URL}/google/run`, payload);
        return response.data;
    } catch (error) {
        console.error('Error sending chat prompt:', error);
        throw error;
    }
}

export async function getChats(): Promise<ChatSession[]> {
    try {
        const response = await axios.get<ChatSession[]>(`${API_URL}/chats`);
        return response.data.filter(chat => chat.is_active); // Only show active chats by default
    } catch (error) {
        console.error('Error fetching chats:', error);
        return [];
    }
}

export async function getChatHistory(chatId: number): Promise<ChatMessage[]> {
    try {
        const response = await axios.get<any>(`${API_URL}/chats/${chatId}`);
        // Assuming backend returns { messages: [...] } or just [...]
        // Adjust based on actual backend response structure. 
        // If backend returns the full chat object with a 'history' or 'messages' field:
        return response.data.history || response.data.messages || [];
    } catch (error) {
        console.error('Error fetching chat history:', error);
        return [];
    }
}

export async function archiveChat(chatId: number): Promise<boolean> {
    try {
        await axios.patch(`${API_URL}/chats/${chatId}/visibility`, { is_active: false });
        return true;
    } catch (error) {
        console.error('Error archiving chat:', error);
        return false;
    }
}
