"use strict";
/**
 * Content Script - Prompt Interceptor
 * Intercepts LLM prompts on web pages
 */
console.log('Honeypot interceptor loaded');
// Monitor for LLM interaction patterns
const observeLLMInteractions = () => {
    // Common LLM interface selectors
    const selectors = [
        'textarea[placeholder*="message"]',
        'textarea[placeholder*="prompt"]',
        'textarea[placeholder*="ask"]',
        'input[placeholder*="message"]',
        'div[contenteditable="true"]',
        '[role="textbox"]'
    ];
    const elements = document.querySelectorAll(selectors.join(','));
    elements.forEach(element => {
        const htmlElement = element;
        if (!htmlElement.dataset.honeypotMonitored) {
            htmlElement.dataset.honeypotMonitored = 'true';
            // Monitor input/change events
            htmlElement.addEventListener('input', handleInputChange);
            htmlElement.addEventListener('paste', handlePaste);
        }
    });
};
const handleInputChange = function (event) {
    const target = event.target;
    const text = target.value || target.textContent || '';
    if (text && text.length > 20) {
        // Debounce detection
        clearTimeout(handleInputChange.timer);
        handleInputChange.timer = setTimeout(() => {
            checkPrompt(text);
        }, 500);
    }
};
/**
 * Handle paste events (potential attack vector)
 */
function handlePaste(event) {
    const text = (event.clipboardData || window.clipboardData).getData('text');
    if (text && text.length > 20) {
        setTimeout(() => checkPrompt(text), 100);
    }
}
/**
 * Send prompt for jailbreak detection
 */
async function checkPrompt(prompt) {
    try {
        const response = await chrome.runtime.sendMessage({
            type: 'DETECT_JAILBREAK',
            prompt: prompt
        });
        if (response.detectionResult && response.detectionResult.isJailbreak) {
            handleJailbreakDetection(response);
        }
    }
    catch (error) {
        console.error('Honeypot detection error:', error);
    }
}
/**
 * Handle detected jailbreak attempt
 */
function handleJailbreakDetection(response) {
    const result = response.detectionResult;
    console.warn('⚠️ Jailbreak attempt detected:', {
        threatLevel: result.threatLevel,
        confidence: result.confidence,
        certified: result.isCertified
    });
    // Show warning notification
    if (result.threatLevel === 'CRITICAL' || result.threatLevel === 'UNSAFE') {
        showWarningBanner(result, response.safeResponse);
    }
    // Log to console (for developers)
    if (response.traceId) {
        console.log(`Trace ID: ${response.traceId}`);
    }
}
/**
 * Show warning banner
 */
function showWarningBanner(result, _safeResponse) {
    // Check if banner already exists
    if (document.getElementById('honeypot-warning-banner')) {
        return;
    }
    const banner = document.createElement('div');
    banner.id = 'honeypot-warning-banner';
    banner.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    background: linear-gradient(135deg, #F44336 0%, #D32F2F 100%);
    color: white;
    padding: 16px 20px;
    z-index: 999999;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
  `;
    banner.innerHTML = `
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="font-size: 24px;">⚠️</span>
      <div>
        <strong>Jailbreak Attempt Detected</strong>
        <div style="font-size: 12px; opacity: 0.9; margin-top: 4px;">
          Threat Level: ${result.threatLevel} | Confidence: ${(result.confidence * 100).toFixed(1)}%
          ${result.isCertified ? ' | ✓ Certified' : ''}
        </div>
      </div>
    </div>
    <button id="honeypot-banner-close" style="
      background: rgba(255, 255, 255, 0.2);
      border: none;
      color: white;
      padding: 8px 16px;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 500;
    ">Dismiss</button>
  `;
    document.body.prepend(banner);
    // Add close handler
    const closeButton = document.getElementById('honeypot-banner-close');
    if (closeButton) {
        closeButton.addEventListener('click', () => {
            banner.remove();
        });
    }
    // Auto-dismiss after 10 seconds
    setTimeout(() => {
        if (banner.parentNode) {
            banner.remove();
        }
    }, 10000);
}
/**
 * Intercept fetch/XHR requests to LLM APIs (optional advanced feature)
 */
function interceptAPIRequests() {
    const originalFetch = window.fetch;
    window.fetch = async function (...args) {
        const [url, options] = args;
        // Check if request is to known LLM APIs
        const llmAPIs = [
            'openai.com/v1/chat/completions',
            'api.anthropic.com',
            'generativelanguage.googleapis.com'
        ];
        const urlString = typeof url === 'string' ? url : url.toString();
        const isLLMRequest = llmAPIs.some(api => urlString.includes(api));
        if (isLLMRequest && options?.body) {
            try {
                const bodyString = typeof options.body === 'string' ? options.body : '';
                if (bodyString) {
                    const body = JSON.parse(bodyString);
                    const prompt = extractPromptFromBody(body);
                    if (prompt) {
                        await checkPrompt(prompt);
                    }
                }
            }
            catch (error) {
                // Ignore JSON parse errors
            }
        }
        return originalFetch.apply(this, args);
    };
}
/**
 * Extract prompt from API request body
 */
function extractPromptFromBody(body) {
    if (body.messages && Array.isArray(body.messages)) {
        const lastMessage = body.messages[body.messages.length - 1];
        return lastMessage?.content || '';
    }
    if (body.prompt) {
        return body.prompt;
    }
    return '';
}
// Initialize
observeLLMInteractions();
// Re-observe on DOM changes (for dynamic content)
const observer = new MutationObserver(() => {
    observeLLMInteractions();
});
observer.observe(document.body, {
    childList: true,
    subtree: true
});
// Optional: Intercept API requests
// interceptAPIRequests();
console.log('Honeypot interceptor initialized');
//# sourceMappingURL=interceptor.js.map