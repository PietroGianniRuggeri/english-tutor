import React from 'react';

export default function StartScreen({
    apiKey, onApiKeyChange,
    practiceTopic, onPracticeTopicChange,
    voices, selectedVoiceURI, setSelectedVoiceURI,
    onStartSession
}) {
    return (
        <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full text-center">
            <div className="w-24 h-24 bg-purple-600/20 text-purple-400 rounded-full flex items-center justify-center text-5xl mb-6 ring-4 ring-purple-600/30">
                🎙️
            </div>
            <h2 className="text-3xl font-bold mb-4 text-white">Domina el inglés hablando</h2>
            <p className="text-gray-400 mb-8 leading-relaxed">
                Practica conversación de nivel principiante con tu tutor de Inteligencia Artificial. Te escucharemos y corregiremos suavemente tus errores.
                <br /><br />
                <span className="text-orange-300 text-sm">Nota: El micrófono evaluará tu gramática. Si dices cosas en español ("Hola", "Pedro") el sistema intentará forzarlas como palabras en inglés y parecerá que no te entiende. ¡Intenta hablar solo en inglés o deletrear!</span>
            </p>

            <div className="w-full bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700">
                <label className="block text-left text-sm font-medium text-gray-300 mb-2">
                    Groq API Key (Llama 3)
                </label>
                <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => onApiKeyChange(e.target.value)}
                    placeholder="gsk_..."
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none mb-4 transition"
                />

                <label className="block text-left text-sm font-medium text-gray-300 mb-2 mt-4">
                    Tema a practicar (Opcional)
                </label>
                <input
                    type="text"
                    value={practiceTopic}
                    onChange={(e) => onPracticeTopicChange(e.target.value)}
                    placeholder="Ej: Entrevista de trabajo, pedir en un restaurante..."
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none mb-6 transition"
                />

                {voices && voices.length > 0 && (
                    <div className="mb-6">
                        <label className="block text-left text-sm font-medium text-gray-300 mb-2">
                            Voz del Tutor
                        </label>
                        <select
                            value={selectedVoiceURI}
                            onChange={(e) => setSelectedVoiceURI(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition appearance-none"
                        >
                            {voices.map(voice => (
                                <option key={voice.voiceURI} value={voice.voiceURI}>
                                    {voice.name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                <button
                    onClick={onStartSession}
                    className="w-full py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-purple-600/30 transition-all hover:-translate-y-1 active:translate-y-0"
                >
                    Comenzar Práctica
                </button>
            </div>
        </div>
    );
}
