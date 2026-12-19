import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { AiChatMessage, aiChatService } from '../../services/aiChatService';
import './MedicalAiChatbot.css';

const CLINICAL_ROLES = new Set(['BAC_SI', 'DIEU_DUONG']);

const QUICK_PROMPTS = [
    'Kiểm tra tương tác giữa Paracetamol và Ibuprofen, lưu ý cho bệnh nhân suy gan/thận.',
    'Gợi ý chẩn đoán phân biệt cho bệnh nhân sốt cao 39°C, đau đầu, đau nhức cơ 3 ngày.',
    'Liệt kê các chuyên khoa và bác sĩ hiện có tại MediCare Clinic để hội chẩn.',
    'Tra cứu nhanh các thuốc hạ sốt, giảm đau hiện có trong danh mục phòng khám.',
];

function renderFormattedText(text: string): React.ReactNode {
    const lines = text.split('\n');
    return lines.map((line, lineIdx) => {
        const segments = line.split(/(\*\*[^*]+\*\*)/g);
        return (
            <p key={lineIdx} className="ai-chat-line">
                {segments.map((seg, segIdx) => {
                    if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
                        return <strong key={segIdx}>{seg.slice(2, -2)}</strong>;
                    }
                    return <React.Fragment key={segIdx}>{seg}</React.Fragment>;
                })}
            </p>
        );
    });
}

export const MedicalAiChatbot: React.FC = () => {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<AiChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    const isClinicalStaff = Boolean(user && CLINICAL_ROLES.has(user.vaiTro));

    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isLoading, isOpen]);

    // Xóa hội thoại khi đăng xuất hoặc đổi tài khoản
    useEffect(() => {
        setMessages([]);
        setErrorMessage(null);
        setIsOpen(false);
    }, [user?.idTaiKhoan]);

    if (!isClinicalStaff) {
        return null;
    }

    const sendMessage = async (rawText: string) => {
        const trimmed = rawText.trim();
        if (!trimmed || isLoading) {
            return;
        }

        const previousHistory = messages;
        const nextMessages: AiChatMessage[] = [
            ...previousHistory,
            { role: 'user', content: trimmed },
        ];

        setMessages(nextMessages);
        setInput('');
        setErrorMessage(null);
        setIsLoading(true);

        try {
            const res = await aiChatService.ask(trimmed, previousHistory);
            setMessages((prev) => [...prev, { role: 'model', content: res.reply }]);
        } catch (err) {
            setErrorMessage(
                err instanceof Error
                    ? err.message
                    : 'Không thể nhận phản hồi từ trợ lý AI.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        void sendMessage(input);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            void sendMessage(input);
        }
    };

    const handleReset = () => {
        setMessages([]);
        setErrorMessage(null);
    };

    if (!isOpen) {
        return (
            <button
                type="button"
                className="ai-chat-launcher"
                onClick={() => setIsOpen(true)}
                aria-label="Mở Trợ lý AI Y khoa"
            >
                <span className="ai-chat-launcher-badge">AI</span>
                <span>Trợ lý Y khoa</span>
            </button>
        );
    }

    return (
        <section className="ai-chat-panel" aria-label="Trợ lý AI Y khoa MediCare">
            <header className="ai-chat-header">
                <div className="ai-chat-title-group">
                    <h3 className="ai-chat-title">Trợ lý AI Y khoa</h3>
                    <span className="ai-chat-subtitle">
                        Hỗ trợ lâm sàng • MediCare Clinic
                    </span>
                </div>
                <div className="ai-chat-header-actions">
                    {messages.length > 0 && (
                        <button
                            type="button"
                            className="ai-chat-icon-btn"
                            onClick={handleReset}
                            title="Bắt đầu cuộc trò chuyện mới"
                        >
                            Mới
                        </button>
                    )}
                    <button
                        type="button"
                        className="ai-chat-icon-btn"
                        onClick={() => setIsOpen(false)}
                        aria-label="Thu gọn trợ lý AI"
                    >
                        Đóng
                    </button>
                </div>
            </header>

            <div className="ai-chat-disclaimer">
                ⚠️ Thông tin AI chỉ mang tính tham khảo hỗ trợ lâm sàng, không thay thế
                chẩn đoán và quyết định kê đơn của bác sĩ điều trị.
            </div>

            <div className="ai-chat-messages">
                {messages.length === 0 ? (
                    <div className="ai-chat-empty">
                        <div>
                            Xin chào <strong>{user?.hoTen || user?.tenDangNhap}</strong>.
                            Tôi có thể hỗ trợ tra cứu nhanh y khoa, tương tác thuốc,
                            gợi ý chẩn đoán phân biệt và thông tin chuyên khoa/thuốc
                            tại phòng khám.
                        </div>
                        <div className="ai-chat-suggestions">
                            {QUICK_PROMPTS.map((prompt) => (
                                <button
                                    key={prompt}
                                    type="button"
                                    className="ai-chat-suggestion-btn"
                                    onClick={() => void sendMessage(prompt)}
                                    disabled={isLoading}
                                >
                                    {prompt}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    messages.map((msg, idx) => (
                        <div key={idx} className={`ai-chat-bubble ${msg.role}`}>
                            {renderFormattedText(msg.content)}
                        </div>
                    ))
                )}

                {isLoading && (
                    <div className="ai-chat-bubble model ai-chat-typing">
                        Đang tra cứu và phân tích...
                    </div>
                )}

                {errorMessage && (
                    <div className="ai-chat-bubble error">{errorMessage}</div>
                )}

                <div ref={messagesEndRef} />
            </div>

            <form className="ai-chat-form" onSubmit={handleSubmit}>
                <textarea
                    className="ai-chat-input"
                    rows={1}
                    placeholder="Nhập câu hỏi y khoa, tương tác thuốc, triệu chứng..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isLoading}
                    maxLength={2000}
                />
                <button
                    type="submit"
                    className="ai-chat-send-btn"
                    disabled={isLoading || !input.trim()}
                >
                    Gửi
                </button>
            </form>
        </section>
    );
};
