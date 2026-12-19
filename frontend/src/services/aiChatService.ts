import axios from 'axios';
import api from './api';

export interface AiChatMessage {
    role: 'user' | 'model';
    content: string;
}

export interface AiChatRequest {
    message: string;
    history: AiChatMessage[];
}

export interface AiChatResponse {
    reply: string;
    model: string;
    disclaimer: string;
}

export class AiChatError extends Error {
    public readonly cause?: unknown;

    constructor(message: string, cause?: unknown) {
        super(message);
        this.name = 'AiChatError';
        this.cause = cause;
    }
}

export const aiChatService = {
    async ask(message: string, history: AiChatMessage[]): Promise<AiChatResponse> {
        try {
            const payload: AiChatRequest = {
                message,
                history: history.slice(-16),
            };
            const res = await api.post<AiChatResponse>('/ai-chat/ask', payload, {
                timeout: 60000,
            });
            return res.data;
        } catch (err) {
            if (axios.isAxiosError(err)) {
                const serverMsg =
                    (err.response?.data as { message?: string } | undefined)?.message;
                if (serverMsg) {
                    throw new AiChatError(serverMsg, err);
                }
                if (err.code === 'ECONNABORTED') {
                    throw new AiChatError(
                        'Trợ lý AI phản hồi quá lâu. Vui lòng thử lại.',
                        err
                    );
                }
            }
            throw new AiChatError(
                'Không thể kết nối tới trợ lý AI. Vui lòng thử lại.',
                err
            );
        }
    },
};
