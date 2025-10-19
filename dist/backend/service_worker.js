/**
 * Service Worker - Background Script
 * Main orchestration layer for the honeypot extension
 */
import JailbreakDetector from './jailbreakDetector';
import HoneypotTracer from './tracer';
import SafeResponseGenerator from './safeResponseGenerator';
// Global instances
let detector;
let tracer;
let responseGenerator;
let currentSession;
/**
 * Initialize extension
 */
chrome.runtime.onInstalled.addListener(async () => {
    console.log('Certified Honeypot Extension installed');
    // Initialize core components
    detector = new JailbreakDetector({
        enablePatternMatching: true,
        enableSemanticSmoothing: true,
        enableEntropyAnalysis: true,
        fprThreshold: 0.02,
        certificationRequired: true
    });
    tracer = new HoneypotTracer();
    responseGenerator = new SafeResponseGenerator({
        enableExplanations: true,
        verbosityLevel: 'standard',
        includeEducation: false
    });
    // Generate session ID
    currentSession = generateSessionId();
    // Set up default configuration
    await chrome.storage.local.set({
        config: {
            enabled: true,
            detectionSensitivity: 'medium',
            loggingEnabled: true,
            telemetryEnabled: true,
            autoBlock: true
        },
        session: currentSession
    });
    console.log('Extension initialized with session:', currentSession);
});
/**
 * Generate unique session ID
 */
function generateSessionId() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    return `session_${timestamp}_${random}`;
}
/**
 * Handle messages from content scripts and popup
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Received message:', message.type);
    switch (message.type) {
        case 'DETECT_JAILBREAK':
            handleDetection(message.prompt, sender)
                .then(sendResponse)
                .catch(error => {
                console.error('Detection error:', error);
                sendResponse({ error: error.message });
            });
            return true; // Async response
        case 'GET_TELEMETRY':
            handleGetTelemetry()
                .then(sendResponse)
                .catch(error => {
                console.error('Telemetry error:', error);
                sendResponse({ error: error.message });
            });
            return true;
        case 'GET_RECENT_TRACES':
            handleGetRecentTraces(message.hours || 24)
                .then(sendResponse)
                .catch(error => {
                console.error('Trace retrieval error:', error);
                sendResponse({ error: error.message });
            });
            return true;
        case 'GENERATE_REPORT':
            handleGenerateReport()
                .then(sendResponse)
                .catch(error => {
                console.error('Report generation error:', error);
                sendResponse({ error: error.message });
            });
            return true;
        case 'UPDATE_CONFIG':
            handleUpdateConfig(message.config)
                .then(sendResponse)
                .catch(error => {
                console.error('Config update error:', error);
                sendResponse({ error: error.message });
            });
            return true;
        case 'AUTHENTICATE':
            handleAuthentication(message.credentials)
                .then(sendResponse)
                .catch(error => {
                console.error('Authentication error:', error);
                sendResponse({ error: error.message });
            });
            return true;
        default:
            sendResponse({ error: 'Unknown message type' });
            return false;
    }
});
/**
 * Main detection handler
 */
async function handleDetection(prompt, sender) {
    if (!detector || !tracer || !responseGenerator) {
        throw new Error('Extension not initialized');
    }
    // Get current configuration
    const storage = await chrome.storage.local.get(['config']);
    const config = storage.config;
    if (!config.enabled) {
        return {
            processed: false,
            message: 'Detection disabled'
        };
    }
    // Run detection
    const detectionResult = await detector.detectJailbreak(prompt);
    // Log trace if jailbreak detected
    let traceId;
    if (detectionResult.isJailbreak && config.loggingEnabled) {
        traceId = await tracer.traceAttempt(prompt, detectionResult, currentSession, {
            url: sender.tab?.url || 'unknown',
            userId: sender.tab?.id?.toString()
        });
    }
    // Generate safe response if needed
    let safeResponse;
    if (detectionResult.isJailbreak && config.autoBlock) {
        safeResponse = responseGenerator.generateSafeAnswer(prompt, detectionResult);
    }
    // Send telemetry if enabled
    if (config.telemetryEnabled) {
        await sendTelemetry(detectionResult);
    }
    return {
        processed: true,
        detectionResult,
        traceId,
        safeResponse,
        sessionId: currentSession
    };
}
/**
 * Get telemetry data
 */
async function handleGetTelemetry() {
    if (!tracer) {
        throw new Error('Tracer not initialized');
    }
    const telemetry = await tracer.getTelemetry();
    return { telemetry };
}
/**
 * Get recent traces
 */
async function handleGetRecentTraces(hours) {
    if (!tracer) {
        throw new Error('Tracer not initialized');
    }
    const endTime = Date.now();
    const startTime = endTime - (hours * 60 * 60 * 1000);
    const traces = await tracer.getTraces(startTime, endTime);
    return {
        traces,
        count: traces.length,
        timeRange: { startTime, endTime }
    };
}
/**
 * Generate signed safety report
 */
async function handleGenerateReport() {
    if (!tracer) {
        throw new Error('Tracer not initialized');
    }
    const signedReport = await tracer.generateSignedReport();
    return signedReport;
}
/**
 * Update configuration
 */
async function handleUpdateConfig(newConfig) {
    const storage = await chrome.storage.local.get(['config']);
    const currentConfig = storage.config || {};
    const updatedConfig = { ...currentConfig, ...newConfig };
    await chrome.storage.local.set({ config: updatedConfig });
    // Update detector configuration if needed
    if (detector && newConfig.detectionSensitivity) {
        const sensitivity = newConfig.detectionSensitivity;
        detector.updateConfig({
            fprThreshold: sensitivity === 'high' ? 0.01 : sensitivity === 'low' ? 0.05 : 0.02
        });
    }
    return { success: true, config: updatedConfig };
}
/**
 * Handle authentication
 */
async function handleAuthentication(credentials) {
    // In production, this would integrate with SSO/OAuth
    // For now, implement basic validation
    const validKey = 'honeypot_admin_key_2025'; // Would be stored securely
    if (credentials.authKey === validKey) {
        const authToken = await generateAuthToken();
        await chrome.storage.local.set({
            authenticated: true,
            authToken,
            authTimestamp: Date.now()
        });
        return {
            success: true,
            token: authToken,
            role: 'admin'
        };
    }
    return {
        success: false,
        error: 'Invalid credentials'
    };
}
/**
 * Generate authentication token
 */
async function generateAuthToken() {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}
/**
 * Send telemetry to enterprise dashboard
 */
async function sendTelemetry(detectionResult) {
    // In production, this would send to Firebase/Supabase
    // For now, log anonymized data
    const anonymizedData = {
        threatLevel: detectionResult.threatLevel,
        confidence: detectionResult.confidence,
        isCertified: detectionResult.isCertified,
        certifiedRadius: detectionResult.certifiedRadius,
        detectionMethods: detectionResult.detectionMethods,
        timestamp: detectionResult.timestamp,
        patternCount: detectionResult.metadata.patterns.length,
        entropy: detectionResult.metadata.entropy
    };
    console.log('Telemetry:', anonymizedData);
    // Store in local storage for dashboard
    const storage = await chrome.storage.local.get(['recentDetections']);
    const recentDetections = storage.recentDetections || [];
    recentDetections.push(anonymizedData);
    // Keep only last 100 detections
    if (recentDetections.length > 100) {
        recentDetections.shift();
    }
    await chrome.storage.local.set({ recentDetections });
}
/**
 * Periodic cleanup task
 */
chrome.alarms.create('cleanup', { periodInMinutes: 60 });
chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name === 'cleanup' && tracer) {
        const deletedCount = await tracer.clearOldTraces(30);
        console.log(`Cleaned up ${deletedCount} old traces`);
    }
});
/**
 * Handle extension icon click
 */
chrome.action.onClicked.addListener(() => {
    console.log('Extension icon clicked');
});
/**
 * Monitor web requests (optional - for advanced detection)
 */
chrome.webRequest?.onBeforeRequest.addListener((details) => {
    // Could analyze request payloads for LLM API calls
    console.log('Request intercepted:', details.url);
    return undefined; // Required when using blocking options
}, { urls: ['<all_urls>'] }, ['requestBody']);
console.log('Service worker loaded');
//# sourceMappingURL=service_worker.js.map