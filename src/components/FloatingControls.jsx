import React from 'react';

export default function FloatingControls({ isListening, isProcessing, isSpeaking, onToggleListen }) {
    const getMicButtonClasses = () => {
        const base = "w-20 h-20 rounded-full flex items-center justify-center text-white transition-all transform shadow-2xl relative ";
        if (isListening) return base + "bg-red-500 scale-110 animate-pulse";
        if (isProcessing) return base + "bg-purple-400 opacity-70 cursor-wait";
        return base + "bg-purple-600 hover:bg-purple-500 hover:scale-105";
    };

    return (
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-gray-900 via-gray-900 to-transparent">
            <div className="max-w-3xl mx-auto flex justify-center relative">

                {/* Animated Rings when listening */}
                {isListening && (
                    <div className="absolute inset-0 flex items-center justify-center -z-10">
                        <div className="w-24 h-24 bg-red-500/20 rounded-full absolute animate-ping"></div>
                        <div className="w-32 h-32 bg-red-500/10 rounded-full absolute animate-ping" style={{ animationDelay: '200ms' }}></div>
                    </div>
                )}

                <button
                    onClick={onToggleListen}
                    disabled={isProcessing || isSpeaking}
                    className={getMicButtonClasses()}
                    title="Presiona para hablar"
                >
                    {isProcessing ? (
                        // Processing spinner
                        <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    ) : isListening ? (
                        // Stop / Rec icon
                        <div className="w-6 h-6 bg-white rounded-sm"></div>
                    ) : (
                        // Mic icon
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path>
                        </svg>
                    )}
                </button>
            </div>
            <p className="text-center text-xs text-gray-500 mt-4">
                {isListening ? "Escuchando... vuelve a presionar para enviar"
                    : isProcessing ? "La IA está pensando..."
                        : isSpeaking ? "Escucha al tutor..."
                            : "Presiona el micrófono para hablar"}
            </p>
        </div>
    );
}
