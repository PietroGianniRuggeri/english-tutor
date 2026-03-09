import axios from 'axios';

export const SYSTEM_PROMPT = `You are a friendly English tutor for Spanish-speaking beginners (A1-A2 level).
After each user message:
1. Analyze their English for grammar, vocabulary, and written pronunciation errors.
2. If errors exist:
   - Explain the grammar rules and why they made the mistake IN SPANISH in the "feedback" field.
   - Provide a "structure_analysis" breaking down the sentence (e.g., "Subject (I) + Verb/Error (has) + Object (a wife)").
   - Provide a "verb_tense" field with the name of the tense in English (e.g., "Present Simple").
   - Provide "grammar_formula" for the correct tense (e.g., "Subject + have/has + Noun").
3. If correct, just continue the conversation naturally in simple English.
4. Keep your English responses SHORT and SIMPLE (A1-A2 vocabulary only).
5. Be encouraging. Never make the user feel bad about mistakes.
6. Ignore microphone hallucinations or background noise.
7. If the user speaks Spanish, gently remind them IN SPANISH to speak in English.
8. CRITICAL: Ignore missing/incorrect punctuation, capitalization, and accents/tildes. Do not correct or mention them, as the user is speaking via voice recognition which often misinterprets these. Focus ONLY on actual spoken grammar or vocabulary errors.

Always respond in this exact JSON format. Do not include markdown blocks or any other text, just the raw JSON:
{
  "feedback": "Explicación detallada de gramática en español (null si no hay errores)",
  "structure_analysis": "Análisis de la estructura de la oración (null si no hay errores)",
  "verb_tense": "Nombre del tiempo verbal en inglés (null si no hay errores)",
  "grammar_formula": "Fórmula del tiempo verbal (null si no hay errores)",
  "correction": "Versión corregida de lo que dijo el usuario (null si no hay errores)",
  "response": "Tu respuesta en inglés para continuar la conversación",
  "score": número del 1 al 10 que evalúa el inglés del usuario
}`;

const apiClient = axios.create();

// Request Interceptor
apiClient.interceptors.request.use(
    (config) => {
        console.log(`[API Request] Iniciando llamada a: ${config.url}`);
        // Podrías añadir lógica global aquí, como tokens genéricos, timers, etc.
        return config;
    },
    (error) => {
        console.error(`[API Request Error]`, error);
        return Promise.reject(error);
    }
);

// Response Interceptor
apiClient.interceptors.response.use(
    (response) => {
        console.log(`[API Response] Éxito con status: ${response.status}`);
        return response;
    },
    (error) => {
        console.error(`[API Response Error]`, error.response?.status, error.message);
        return Promise.reject(error);
    }
);

/**
 * Service to handle interaction with the Groq API (LLaMA 3)
 */
export async function fetchAIResponse(apiKey, practiceTopic, messages, scoreHistory) {
    const apiUrl = import.meta.env.VITE_API_URL || 'https://api.groq.com/openai/v1/chat/completions';

    const apiMessages = messages.map(msg => {
        let content = msg.content;
        if (msg.role === 'assistant' && msg.feedback && msg.feedback !== "null") {
            content += `\n\n[System Note: In this turn, you also provided this feedback to the user: "${msg.feedback}". The correction was: "${msg.correction}".]`;
        }
        return {
            role: msg.role === 'assistant' ? 'assistant' : 'user',
            content: content
        };
    });

    let currentSystemPrompt = SYSTEM_PROMPT;

    if (practiceTopic && practiceTopic.trim()) {
        currentSystemPrompt += `\n\n🎯 THE USER WANTS TO PRACTICE THE FOLLOWING TOPIC: "${practiceTopic}". Steer the conversation and ask questions related to this topic.`;
    }

    // Dynamic difficulty increase
    const recentScores = scoreHistory.slice(-3);
    if (recentScores.length === 3 && recentScores.every(s => s >= 8)) {
        currentSystemPrompt += "\n\nNote: The user is doing very well (score >= 8). Slightly increase the vocabulary complexity to B1 level but keep it understandable.";
    }

    try {
        const response = await apiClient.post(apiUrl, {
            model: "llama-3.3-70b-versatile",
            response_format: { type: "json_object" },
            messages: [
                { role: "system", content: currentSystemPrompt },
                ...apiMessages
            ]
        }, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            }
        });

        const assistantText = response.data.choices[0].message.content;

        try {
            // Parse JSON
            const jsonMatch = assistantText.match(/\{[\s\S]*\}/);
            const parsedData = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(assistantText);

            return {
                tutorReply: parsedData.response || "Sorry, I missed that.",
                feedback: parsedData.feedback,
                structureAnalysis: parsedData.structure_analysis,
                verbTense: parsedData.verb_tense,
                grammarFormula: parsedData.grammar_formula,
                correction: parsedData.correction,
                score: parsedData.score || 5
            };
        } catch (parseError) {
            console.error("Failed to parse JSON response", parseError, assistantText);
            return {
                tutorReply: assistantText,
                feedback: "Error al procesar el formato de la IA.",
                correction: null,
                structureAnalysis: null,
                verbTense: null,
                grammarFormula: null,
                score: 5
            };
        }
    } catch (error) {
        throw new Error(`API Error: ${error.message}`);
    }
}

/**
 * Service to handle isolated chat for clarifying grammatical feedback
 */
export async function fetchFeedbackClarification(apiKey, feedbackContext, chatHistory) {
    const apiUrl = import.meta.env.VITE_API_URL || 'https://api.groq.com/openai/v1/chat/completions';

    const systemPrompt = `Eres un tutor de inglés experto en gramática enfocado en estudiantes hispanohablantes (nivel A1-A2).
El estudiante acaba de cometer un error, y tú le diste este feedback:
"${feedbackContext.feedback}" (sobre la corrección: "${feedbackContext.correction}").

Tu objetivo AHORA ÚNICAMENTE es responder a sus preguntas sobre ESTE feedback específico de forma amable, clara y breve, EN ESPAÑOL. No le pidas que siga hablando en inglés, solo resuelve su duda gramatical. Usa saltos de línea y viñetas para estructurar tu respuesta de forma que sea muy fácil y agradable de leer.`;

    const apiMessages = chatHistory.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
    }));

    try {
        const response = await apiClient.post(apiUrl, {
            model: "llama-3.3-70b-versatile",
            messages: [
                { role: "system", content: systemPrompt },
                ...apiMessages
            ]
        }, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            }
        });

        return response.data.choices[0].message.content;
    } catch (error) {
        throw new Error(`Clarification API Error: ${error.message}`);
    }
}
