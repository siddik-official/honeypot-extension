/**
 * Content Script - Prompt Interceptor
 * Intercepts LLM prompts on web pages
 */
declare const observeLLMInteractions: () => void;
/**
 * Handle input changes
 */
interface HandleInputChangeFunction {
    (event: Event): void;
    timer?: ReturnType<typeof setTimeout>;
}
declare const handleInputChange: HandleInputChangeFunction;
/**
 * Handle paste events (potential attack vector)
 */
declare function handlePaste(event: ClipboardEvent): void;
/**
 * Send prompt for jailbreak detection
 */
declare function checkPrompt(prompt: string): Promise<void>;
/**
 * Handle detected jailbreak attempt
 */
declare function handleJailbreakDetection(response: any): void;
/**
 * Show warning banner
 */
declare function showWarningBanner(result: any, _safeResponse: any): void;
/**
 * Intercept fetch/XHR requests to LLM APIs (optional advanced feature)
 */
declare function interceptAPIRequests(): void;
/**
 * Extract prompt from API request body
 */
declare function extractPromptFromBody(body: any): string;
declare const observer: MutationObserver;
//# sourceMappingURL=interceptor.d.ts.map