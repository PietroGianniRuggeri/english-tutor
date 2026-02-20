import React from 'react';

export default function Header({ sessionActive, accumulatedScore, isSpeaking, onEndSession }) {
    return (
        <header className="bg-gray-800 border-b border-gray-700 p-4 sticky top-0 z-10 shadow-md">
            <div className="max-w-3xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center text-xl shadow-lg">
                        ✨
                    </div>
                    <div>
                        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-purple-200">
                            English Tutor
                        </h1>
                        {sessionActive && (
                            <div className="text-xs text-purple-300 font-medium tracking-wider uppercase flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></span>
                                A1/A2 Practice
                            </div>
                        )}
                    </div>
                </div>

                {sessionActive && (
                    <div className="flex items-center gap-4">
                        {/* Score Indicator */}
                        <div className="flex flex-col items-end">
                            <span className="text-xs text-gray-400 mb-1">Score ({accumulatedScore}/10)</span>
                            <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-purple-600 to-indigo-400 transition-all duration-500"
                                    style={{ width: `${(accumulatedScore / 10) * 100}%` }}
                                ></div>
                            </div>
                        </div>
                        <button
                            onClick={onEndSession}
                            className="text-sm px-3 py-1.5 rounded-lg bg-gray-700 hover:bg-gray-600 transition"
                        >
                            Terminar
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}
