import { ClipboardItem, ItemType, CustomCategory } from '../types';

// IMPORTANT: Replace this with your actual Cloudflare Worker URL after you deploy it.
const WORKER_URL = 'https://geminisetup.petersonhoops13.workers.dev/';

// Helper function to call the Cloudflare worker
const callWorker = async (action: string, payload: object) => {
    if (WORKER_URL.includes('your-worker-name')) {
        throw new Error("Please update the WORKER_URL in services/geminiService.ts with your deployed Cloudflare Worker URL.");
    }

    const response = await fetch(WORKER_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action, payload }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'An unknown error occurred.' }));
        throw new Error(errorData.message || `Request failed with status ${response.status}`);
    }

    const data = await response.json();
    return data.result;
};


// Helper to handle and format errors from the proxy call
const handleProxyError = (error: any, defaultMessage: string): Error => {
    console.error("Gemini proxy call failed:", error);
    return new Error(error.message || defaultMessage);
};


export const aiSearch = async (query: string, items: ClipboardItem[]): Promise<string[]> => {
  try {
    const result = await callWorker('search', { query, items });
    return result;
  } catch (error) {
    throw handleProxyError(error, "AI search failed. Please try again.");
  }
};

export const extractTextFromImage = async (base64Image: string, mimeType: string): Promise<string> => {
    try {
        const result = await callWorker('ocr', { image: base64Image, mimeType });
        return result;
    } catch (error) {
        throw handleProxyError(error, "Could not extract text from the image. Please try again.");
    }
};

export const summarizeText = async (text: string): Promise<{ summary: string }> => {
    try {
        const result = await callWorker('summarize', { text });
        return result;
    } catch (error) {
        throw handleProxyError(error, "AI analysis failed.");
    }
};

export const categorizeTextWithAI = async (text: string, customCategories: CustomCategory[] = []): Promise<string> => {
    try {
        const result = await callWorker('categorize', { text, customCategories });
        // The worker already ensures the result is a valid category name or 'Text Blocks'
        return result;
    } catch (error) {
        throw handleProxyError(error, "AI categorization failed.");
    }
};