import React from 'react';

export default function ChatBubble({ role, content, isSpeaking, isLatestAssistantMessage, onReplay }) {
    return (
        <div className={`flex w-full ${role === 'user' ? 'justify-end' : 'justify-start'} mb-6 items-end gap-3`}>
            {/* Assistant Avatar */}
            {role === 'assistant' && (
                <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg shadow-purple-950/40 border-2 border-purple-500/30 shrink-0 transform hover:scale-105 transition-transform duration-300">
                    <img src="/avatars/teacher.png" alt="Teacher" className="w-full h-full object-cover" />
                </div>
            )}

            <div className={`max-w-[80%] p-5 rounded-3xl shadow-xl ${role === 'user'
                ? 'bg-gradient-to-br from-purple-600 to-indigo-700 text-white rounded-br-none border border-purple-400/30'
                : 'bg-gradient-to-br from-gray-800 to-gray-900 text-gray-100 rounded-bl-none border border-gray-700/50'
                }`}>
                <p className="text-[1.05rem] leading-relaxed font-medium">{content}</p>

                {role === 'assistant' && isLatestAssistantMessage && isSpeaking && (
                    <div className="mt-3 flex items-center gap-1.5 opacity-80">
                        <div className="w-1.5 h-4 bg-purple-400 animate-bounce rounded-full" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-1.5 h-6 bg-purple-400 animate-bounce rounded-full" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-1.5 h-3 bg-purple-400 animate-bounce rounded-full" style={{ animationDelay: '300ms' }}></div>
                    </div>
                )}

                {role === 'assistant' && (!isLatestAssistantMessage || !isSpeaking) && (
                    <div className="mt-3 flex justify-end">
                        <button
                            onClick={onReplay}
                            className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white transition-colors p-1.5 hover:bg-white/10 rounded-lg"
                            title="Reproducir de nuevo"
                            type="button"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                                <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
                            </svg>
                            Reproducir
                        </button>
                    </div>
                )}
            </div>

            {/* User Avatar */}
            {role === 'user' && (
                <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg shadow-gray-950/40 border-2 border-gray-600/30 shrink-0 transform hover:scale-105 transition-transform duration-300">
                    <img src="/avatars/student.png" alt="User" className="w-full h-full object-cover" />
                </div>
            )}
        </div>
    );
}
