import { useState, useEffect, useRef } from 'react';

/**
 * Custom Hook that encapsulates the Web Speech API 
 * (SpeechRecognition and SpeechSynthesis)
 */
export function useSpeech(onTranscriptSubmit, setErrorMsg) {
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [voices, setVoices] = useState([]);
    const [selectedVoiceURI, setSelectedVoiceURI] = useState('');

    const recognitionRef = useRef(null);
    const synthRef = useRef(window.speechSynthesis);
    const transcriptRef = useRef('');

    // Keeps track of the latest submit function to avoid stale closures in effects
    const submitRef = useRef(onTranscriptSubmit);

    useEffect(() => {
        submitRef.current = onTranscriptSubmit;
        transcriptRef.current = transcript;
    });

    useEffect(() => {
        const loadVoices = () => {
            let availableVoices = window.speechSynthesis.getVoices();
            if (availableVoices.length > 0) {
                // Filter for English voices only
                let engVoices = availableVoices.filter(v => v.lang.startsWith('en-'));

                // Sort to bubble "natural" / "Google" / "Premium" voices to the top
                engVoices.sort((a, b) => {
                    const aIsGood = a.name.includes('Google') || a.name.includes('Premium') || a.name.includes('Natural');
                    const bIsGood = b.name.includes('Google') || b.name.includes('Premium') || b.name.includes('Natural');
                    if (aIsGood && !bIsGood) return -1;
                    if (!aIsGood && bIsGood) return 1;
                    return 0;
                });

                setVoices(engVoices);

                // Set default if none selected
                setVoices(prevVoices => {
                    if (engVoices.length > 0) {
                        // Use a functional state update to safely set default without dependency issues
                        setSelectedVoiceURI(currentUri => currentUri || engVoices[0].voiceURI);
                    }
                    return engVoices;
                });
            }
        };

        loadVoices();
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
            window.speechSynthesis.onvoiceschanged = loadVoices;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setErrorMsg('Tu navegador no soporta reconocimiento de voz. Por favor usa Google Chrome.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = true;
        recognition.continuous = true;

        recognition.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }

            const currentTranscript = finalTranscript || interimTranscript;
            setTranscript(currentTranscript);
            transcriptRef.current = currentTranscript;
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error', event.error);
            if (event.error !== 'no-speech') {
                setErrorMsg(`Error de micrófono: ${event.error}`);
            }
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
            const finalText = transcriptRef.current.trim();
            if (finalText.length > 0) {
                // Trigger the callback when microphone naturally closes and there's transcript
                if (submitRef.current) {
                    submitRef.current(finalText);
                }
            }
        };

        recognitionRef.current = recognition;

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
            synthRef.current.cancel();
        };
    }, [setErrorMsg]);

    const speak = (text) => {
        if (!synthRef.current) return;
        synthRef.current.cancel();

        setTimeout(() => {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-US';
            utterance.rate = 0.85;

            const allVoices = synthRef.current.getVoices();

            if (selectedVoiceURI) {
                const chosenVoice = allVoices.find(v => v.voiceURI === selectedVoiceURI);
                if (chosenVoice) utterance.voice = chosenVoice;
            } else {
                const usVoice = allVoices.find(v => v.lang === 'en-US' && v.name.includes('Google')) || allVoices.find(v => v.lang === 'en-US');
                if (usVoice) {
                    utterance.voice = usVoice;
                }
            }

            utterance.onstart = () => setIsSpeaking(true);
            utterance.onend = () => setIsSpeaking(false);
            utterance.onerror = () => setIsSpeaking(false);

            synthRef.current.speak(utterance);
        }, 50);
    };

    const toggleListen = () => {
        if (!recognitionRef.current) return;

        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            setErrorMsg('');
            synthRef.current.cancel();
            setTranscript('');
            try {
                recognitionRef.current.start();
                setIsListening(true);
            } catch (e) {
                console.error("Microphone start error:", e);
                setIsListening(false);
            }
        }
    };

    const clearTranscript = () => {
        setTranscript('');
        transcriptRef.current = '';
    };

    const cancelSpeech = () => {
        synthRef.current.cancel();
        if (recognitionRef.current) {
            recognitionRef.current.abort();
        }
    };

    return {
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
    };
}
