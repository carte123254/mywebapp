// This is the code for your Cloudflare Worker.
// Follow the deployment instructions to set this up.

// The Gemini API endpoint base URL
const API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";

// Helper to safely parse JSON that might be wrapped in markdown code fences by the AI.
const safeJsonParse = (jsonString) => {
    let text = jsonString.trim();
    if (text.startsWith('```json')) {
        text = text.substring(7, text.length - 3).trim();
    } else if (text.startsWith('```')) {
        text = text.substring(3, text.length - 3).trim();
    }
    return JSON.parse(text);
};

// Helper to create a JSON response with appropriate CORS headers
function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*', // Allow requests from any origin
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
        },
    });
}

// A robust helper to extract text from a Gemini API response.
function extractTextFromResponse(data) {
    // 1. Check for immediate blocking due to safety or other reasons.
    if (data.promptFeedback && data.promptFeedback.blockReason) {
        throw new Error(`Request blocked for reason: ${data.promptFeedback.blockReason}`);
    }

    // 2. Ensure candidates exist and the first one is valid.
    if (!data.candidates || data.candidates.length === 0) {
        throw new Error('No candidates returned from the API. The prompt may have been blocked.');
    }

    const candidate = data.candidates[0];

    // 3. Check for abnormal finish reasons.
    if (candidate.finishReason && !['STOP', 'MAX_TOKENS'].includes(candidate.finishReason)) {
        throw new Error(`Generation finished with an unexpected reason: ${candidate.finishReason}`);
    }
    
    // 4. Ensure content and parts exist.
    if (!candidate.content || !candidate.content.parts || candidate.content.parts.length === 0) {
        const safetyIssues = candidate.safetyRatings?.filter(r => r.probability !== 'NEGLIGIBLE').map(r => r.category).join(', ');
        if (safetyIssues) {
            throw new Error(`The response was empty, which may be due to safety filtering for: ${safetyIssues}.`);
        }
        return ""; // Return empty string if no parts but no clear error.
    }

    // 5. Aggregate text from all parts.
    return candidate.content.parts.map(part => part.text || '').join('');
}

async function callGeminiAPI(apiKey, model, body) {
    const GOOGLE_API_URL = `${API_BASE_URL}/${model}:generateContent`;
    const response = await fetch(`${GOOGLE_API_URL}?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const errorData = await response.json();
        console.error("Gemini API Error:", JSON.stringify(errorData, null, 2));
        throw new Error(errorData.error?.message || 'Gemini API call failed');
    }

    const data = await response.json();
    return data;
}

// --- Action Handlers ---

const handleAiSearch = async (payload, apiKey) => {
    const { query, items } = payload;
    const prompt = `
      You are an intelligent semantic search assistant for a clipboard manager app.
      Your task is to analyze a user's natural language query and their clipboard history to find the most relevant items.
      Return an ordered JSON array of the most relevant item IDs.
      Analyze the query for intent, not just keywords. Consider:
      - Time references (e.g., "yesterday", "last week", "today"). The current date is ${new Date().toISOString()}.
      - Item types (e.g., "link", "email", "code snippet", "image with text about...").
      - Vague descriptions (e.g., "that design site," "recipe for cookies").
      User Query: "${query}"
      Clipboard History (JSON format, with timestamps):
      ${JSON.stringify(items.map(item => ({ id: item.id, type: item.item_type, copied_at: item.copied_at, content: item.content.substring(0, 200) })), null, 2)}
      Return a JSON array of item IDs, ordered from most to least relevant based on your semantic analysis.
      For example: ["id-123", "id-456", "id-789"]
      Only return the JSON array of IDs. Do not include any other text or explanation.
      `;

    const body = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
            response_mime_type: "application/json",
        },
    };

    const data = await callGeminiAPI(apiKey, 'gemini-2.5-flash', body);
    const resultText = extractTextFromResponse(data);
    if (!resultText) throw new Error("Received an empty response from the AI service.");
    
    const result = safeJsonParse(resultText);
    return Array.isArray(result) ? result : [];
};

const handleOcr = async (payload, apiKey) => {
    const { image, mimeType } = payload;
    const body = {
        contents: [
            {
                parts: [
                    { inline_data: { mime_type: mimeType, data: image } },
                    { text: "Extract all visible text from this image. Be as accurate as possible. If there is no text, return an empty string." }
                ]
            }
        ]
    };
    const data = await callGeminiAPI(apiKey, 'gemini-pro-vision', body);
    const resultText = extractTextFromResponse(data);
    if (typeof resultText !== 'string') throw new Error("Received an invalid response from the OCR service.");
    return resultText;
};

const handleSummarize = async (payload, apiKey) => {
    const { text } = payload;
    const prompt = `
        Analyze the following text content from a clipboard item.
        Provide a concise, one-sentence summary (max 15 words).
        Return ONLY a valid JSON object with a single key "summary". Example: {"summary": "This is a summary."}

        Text to analyze:
        ---
        ${text.substring(0, 2000)}
        ---
    `;
    const body = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
            response_mime_type: "application/json",
        },
    };

    const data = await callGeminiAPI(apiKey, 'gemini-2.5-flash', body);
    const resultText = extractTextFromResponse(data);
    if (!resultText) throw new Error("Received an empty response from the AI service.");
    return safeJsonParse(resultText);
};

const handleCategorize = async (payload, apiKey) => {
    const { text, customCategories = [] } = payload;
    const validTypes = ['Links', 'Emails', 'Numbers', 'Addresses', 'Code'];
    
    const customCategoryDescriptions = customCategories.map(c => `- ${c.name}: ${c.prompt}`).join('\n');

    const prompt = `
        You are an intelligent text categorization engine.
        Analyze the text provided and classify it into ONE of the following categories.
        First, check against the STANDARD categories. If one matches, use its name.
        If it's just generic text, then check against the user-defined CUSTOM categories.
        If a custom category's rule matches, use its name.
        If no specific category matches, classify it as "Text Blocks".

        STANDARD Categories:
        - Links: URLs, web addresses.
        - Emails: Email addresses.
        - Numbers: Phone numbers.
        - Addresses: Physical mailing addresses.
        - Code: Snippets of programming code.

        CUSTOM Categories (user-defined rules):
        ${customCategoryDescriptions}

        Return ONLY a valid JSON object with a single key "categoryName". The value must be a string.
        Example for a standard match: {"categoryName": "Emails"}
        Example for a custom match: {"categoryName": "Work Receipts"}
        Example for no match: {"categoryName": "Text Blocks"}

        Text to analyze:
        ---
        ${text.substring(0, 1500)}
        ---
    `;
    const body = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
            response_mime_type: "application/json",
        },
    };

    const data = await callGeminiAPI(apiKey, 'gemini-2.5-flash', body);
    const resultText = extractTextFromResponse(data);
    if (!resultText) throw new Error("Received an empty response from the AI service.");
    
    const result = safeJsonParse(resultText);
    const allCategoryNames = [...validTypes, 'Text Blocks', ...customCategories.map(c => c.name)];

    if (result && result.categoryName && allCategoryNames.includes(result.categoryName)) {
        return result.categoryName;
    }
    return 'Text Blocks'; // Fallback
};


// Main worker entry point
export default {
    async fetch(request, env, ctx) {
        // Handle CORS preflight requests
        if (request.method === 'OPTIONS') {
            return new Response(null, {
                headers: {
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'POST, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type',
                },
            });
        }

        if (request.method !== 'POST') {
            return jsonResponse({ message: 'Only POST requests are accepted' }, 405);
        }

        const apiKey = env.API_KEY;
        if (!apiKey) {
            return jsonResponse({ message: 'API_KEY secret is not set in Cloudflare Worker environment' }, 500);
        }

        try {
            const { action, payload } = await request.json();
            let result;

            switch (action) {
                case 'search':
                    result = await handleAiSearch(payload, apiKey);
                    break;
                case 'ocr':
                    result = await handleOcr(payload, apiKey);
                    break;
                case 'summarize':
                    result = await handleSummarize(payload, apiKey);
                    break;
                case 'categorize':
                    result = await handleCategorize(payload, apiKey);
                    break;
                default:
                    return jsonResponse({ message: 'Invalid action provided' }, 400);
            }

            return jsonResponse({ result });
        } catch (error) {
            console.error(`Worker error: ${error.message}`);
            return jsonResponse({ message: error.message || 'An internal server error occurred' }, 500);
        }
    },
};