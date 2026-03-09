import React, { useState } from 'react';
import { fetchFeedbackClarification } from '../services/aiService';

export default function FeedbackCard({ feedback, correction, structureAnalysis, verbTense, grammarFormula, apiKey }) {
    const [question, setQuestion] = useState('');
    const [clarificationChat, setClarificationChat] = useState([]);
    const [isClarifying, setIsClarifying] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!question.trim() || isClarifying) return;

        const userMsg = { role: 'user', content: question };
        const updatedChat = [...clarificationChat, userMsg];

        setClarificationChat(updatedChat);
        setQuestion('');
        setIsClarifying(true);

        try {
            const aiResponse = await fetchFeedbackClarification(
                apiKey,
                { feedback, correction },
                updatedChat
            );
            setClarificationChat([...updatedChat, { role: 'assistant', content: aiResponse }]);
        } catch (error) {
            console.error(error);
            setClarificationChat([...updatedChat, { role: 'assistant', content: 'Lo siento, hubo un error al procesar tu pregunta.' }]);
        } finally {
            setIsClarifying(false);
        }
    };
    if (!feedback || feedback === "null") return null;

    return (
        <div className="mt-3 max-w-[90%] sm:max-w-[80%] w-full animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="relative overflow-hidden bg-gradient-to-br from-orange-950/60 to-gray-900/80 backdrop-blur-xl border border-orange-500/30 rounded-2xl shadow-2xl shadow-orange-950/20">
                {/* Decorative glow */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 blur-3xl -translate-y-12 translate-x-12 rounded-full" />

                <div className="relative p-6 space-y-5">
                    {/* Header */}
                    <div className="flex items-center gap-2 text-orange-400 font-bold text-xs uppercase tracking-widest border-b border-orange-500/20 pb-3">
                        <span className="p-1 bg-orange-500/20 rounded-md text-sm">✨</span>
                        Tutor Feedback
                    </div>

                    {/* Correction */}
                    {correction && correction !== "null" && (
                        <div className="space-y-1.5">
                            <span className="text-[10px] text-orange-400/60 uppercase font-bold tracking-wider">Corrected Version</span>
                            <p className="text-white text-lg font-medium leading-relaxed italic decoration-orange-500/30 underline-offset-4">
                                "{correction}"
                            </p>
                        </div>
                    )}

                    {/* Structure Analysis */}
                    {structureAnalysis && structureAnalysis !== "null" && (
                        <div className="bg-orange-500/5 border border-orange-500/10 rounded-xl p-4 space-y-2">
                            <span className="text-[10px] text-orange-400/60 uppercase font-bold tracking-wider block">Structure Analysis</span>
                            <p className="text-orange-100/90 text-sm font-mono leading-relaxed bg-orange-950/40 p-3 rounded-lg border border-orange-500/10 shadow-inner">
                                {structureAnalysis}
                            </p>
                        </div>
                    )}

                    {/* Grammar Formula & Tense */}
                    {(grammarFormula || verbTense) && (
                        <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-4 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] text-blue-400/60 uppercase font-bold tracking-wider flex items-center gap-1.5">
                                    <span className="text-sm">🧪</span> Grammar Formula
                                </span>
                                {verbTense && verbTense !== "null" && (
                                    <span className="text-xs font-bold text-blue-300 bg-blue-500/20 px-2.5 py-1 rounded-full border border-blue-400/30">
                                        {verbTense}
                                    </span>
                                )}
                            </div>
                            {grammarFormula && grammarFormula !== "null" && (
                                <div className="text-blue-50 font-bold text-sm bg-blue-900/40 px-4 py-2.5 rounded-lg border border-blue-400/20 shadow-lg shadow-blue-950/20">
                                    {grammarFormula}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Detailed Explanation */}
                    <div className="space-y-1.5 pt-1">
                        <span className="text-[10px] text-orange-400/60 uppercase font-bold tracking-wider">Why?</span>
                        <p className="text-orange-50/90 text-[0.95rem] leading-relaxed font-light">
                            {feedback}
                        </p>
                    </div>

                    {/* Clarification Chat Thread */}
                    {clarificationChat.length > 0 && (
                        <div className="pt-4 border-t border-orange-500/20 space-y-3">
                            {clarificationChat.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[90%] p-4 rounded-xl text-[0.95rem] whitespace-pre-wrap leading-relaxed ${msg.role === 'user'
                                        ? 'bg-orange-600/50 text-orange-50 rounded-br-none border border-orange-500/30'
                                        : 'bg-gray-800/80 text-gray-200 rounded-bl-none border border-gray-700/50 shadow-md'
                                        }`}>
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                            {isClarifying && (
                                <div className="flex justify-start">
                                    <div className="bg-gray-800/80 px-4 py-3 rounded-xl rounded-bl-none border border-gray-700/50">
                                        <div className="flex items-center gap-1.5 opacity-60">
                                            <div className="w-1.5 h-1.5 bg-gray-400 animate-pulse rounded-full" style={{ animationDelay: '0ms' }}></div>
                                            <div className="w-1.5 h-1.5 bg-gray-400 animate-pulse rounded-full" style={{ animationDelay: '150ms' }}></div>
                                            <div className="w-1.5 h-1.5 bg-gray-400 animate-pulse rounded-full" style={{ animationDelay: '300ms' }}></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Chat Input for this Feedback */}
                    <div className="pt-2 border-t border-orange-500/20 mt-2">
                        <form onSubmit={handleSubmit} className="flex gap-2">
                            <input
                                type="text"
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                placeholder="Hazle una pregunta al tutor sobre esto..."
                                disabled={isClarifying}
                                className="flex-1 bg-orange-950/30 border border-orange-500/30 rounded-lg px-4 py-2 text-sm text-white placeholder-orange-200/40 focus:outline-none focus:border-orange-400/60 focus:ring-1 focus:ring-orange-400/50 transition-all font-light"
                            />
                            <button
                                type="submit"
                                disabled={!question.trim()}
                                className="bg-orange-600/80 hover:bg-orange-500 text-white p-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center border border-orange-500/50 shadow-md shadow-orange-900/30"
                                title="Enviar pregunta"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="22" y1="2" x2="11" y2="13"></line>
                                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                                </svg>
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
