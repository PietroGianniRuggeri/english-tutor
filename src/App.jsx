import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import StartScreen from './components/StartScreen';
import ChatBubble from './components/ChatBubble';
import FeedbackCard from './components/FeedbackCard';
import FloatingControls from './components/FloatingControls';
import { useSpeech } from './hooks/useSpeech';
import { fetchAIResponse, SYSTEM_PROMPT } from './services/aiService';

export default function EnglishTutor() {
  const [apiKey, setApiKey] = useState(import.meta.env.VITE_GROQ_API_KEY || '');
  const [practiceTopic, setPracticeTopic] = useState('');
  const [sessionActive, setSessionActive] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scoreHistory, setScoreHistory] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const messagesEndRef = useRef(null);
  const isProcessingRef = useRef(false);

  // Derived state
  const accumulatedScore = scoreHistory.length > 0
    ? Math.round(scoreHistory.reduce((a, b) => a + b, 0) / scoreHistory.length)
    : 0;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleUserSubmit = async (userText) => {
    if (isProcessingRef.current || !sessionActive) return;

    setIsProcessing(true);
    isProcessingRef.current = true;

    clearTranscript();

    const newUserMsg = { role: 'user', content: userText };
    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);

    try {
      const { tutorReply, feedback, structureAnalysis, verbTense, grammarFormula, correction, score } = await fetchAIResponse(
        apiKey,
        practiceTopic,
        updatedMessages,
        scoreHistory
      );

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: tutorReply,
        feedback,
        structureAnalysis,
        verbTense,
        grammarFormula,
        correction
      }]);

      setScoreHistory(prev => [...prev, score]);
      speak(tutorReply);

    } catch (error) {
      console.error(error);
      setErrorMsg('Error al conectar con la API. Intenta de nuevo.');
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsProcessing(false);
      isProcessingRef.current = false;
    }
  };

  const {
    isListening,
    isSpeaking,
    transcript,
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    speak,
    toggleListen,
    clearTranscript,
    cancelSpeech
  } = useSpeech(handleUserSubmit, setErrorMsg);

  const startSession = () => {
    if (!apiKey.trim()) {
      setErrorMsg('Por favor ingresa tu API Key de Groq.');
      return;
    }
    setErrorMsg('');
    setSessionActive(true);
    setMessages([]);
    setScoreHistory([]);

    const greeting = practiceTopic.trim()
      ? `Hello! I am your English tutor. Let's talk about ${practiceTopic}. Are you ready?`
      : "Hello! I am your English tutor. We can talk about your daily routine, food, or family. Are you ready to practice?";

    setMessages([{
      role: 'assistant',
      content: greeting,
      feedback: null,
      structureAnalysis: null,
      verbTense: null,
      grammarFormula: null,
      correction: null
    }]);

    speak(greeting);
  };

  const endSession = () => {
    setSessionActive(false);
    cancelSpeech();
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col font-sans">
      <Header
        sessionActive={sessionActive}
        accumulatedScore={accumulatedScore}
        isSpeaking={isSpeaking}
        onEndSession={endSession}
      />

      <main className="flex-1 max-w-3xl w-full mx-auto p-4 flex flex-col pt-6 pb-32">
        {errorMsg && (
          <div className="mb-4 p-4 bg-orange-900/50 border border-orange-700 text-orange-200 rounded-xl flex items-start gap-3">
            <span className="text-xl">⚠️</span>
            <p className="text-sm">{errorMsg}</p>
          </div>
        )}

        {!sessionActive ? (
          <StartScreen
            apiKey={apiKey}
            onApiKeyChange={setApiKey}
            practiceTopic={practiceTopic}
            onPracticeTopicChange={setPracticeTopic}
            voices={voices}
            selectedVoiceURI={selectedVoiceURI}
            setSelectedVoiceURI={setSelectedVoiceURI}
            onStartSession={startSession}
          />
        ) : (
          <div className="flex-1 flex flex-col gap-6 w-full">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col w-full ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <ChatBubble
                  role={msg.role}
                  content={msg.content}
                  isSpeaking={isSpeaking}
                  isLatestAssistantMessage={msg.role === 'assistant' && idx === messages.length - 1}
                  onReplay={() => speak(msg.content)}
                />

                {msg.role === 'assistant' && msg.feedback && msg.feedback !== "null" && (
                  <FeedbackCard
                    feedback={msg.feedback}
                    correction={msg.correction}
                    structureAnalysis={msg.structureAnalysis}
                    verbTense={msg.verbTense}
                    grammarFormula={msg.grammarFormula}
                    apiKey={apiKey}
                  />
                )}
              </div>
            ))}

            {/* Realtime Transcript preview */}
            {transcript && (
              <div className="flex flex-col items-end w-full opacity-60">
                <div className="max-w-[85%] sm:max-w-[75%] p-4 bg-purple-600/50 text-white rounded-2xl rounded-tr-sm border border-purple-500/50">
                  <p className="text-lg italic">{transcript}</p>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} className="h-4" />
          </div>
        )}
      </main>

      {sessionActive && (
        <FloatingControls
          isListening={isListening}
          isProcessing={isProcessing}
          isSpeaking={isSpeaking}
          onToggleListen={toggleListen}
        />
      )}
    </div>
  );
}
