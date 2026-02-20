import React from 'react';

export default function FeedbackCard({ feedback, correction, structureAnalysis, verbTense, grammarFormula }) {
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
                </div>
            </div>
        </div>
    );
}
