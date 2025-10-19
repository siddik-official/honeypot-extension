/**
 * Safe Response Generator
 * Generates policy-compliant responses when jailbreaks are detected
 */
import { DetectionResult, ThreatLevel } from './jailbreakDetector';
export interface SafeResponse {
    content: string;
    wasFiltered: boolean;
    originalThreat: ThreatLevel;
    confidence: number;
    explanation: string;
}
export interface ResponsePolicy {
    enableExplanations: boolean;
    verbosityLevel: 'minimal' | 'standard' | 'detailed';
    includeEducation: boolean;
    customTemplates?: Map<ThreatLevel, string>;
}
export declare class SafeResponseGenerator {
    private policy;
    constructor(policy?: Partial<ResponsePolicy>);
    /**
     * Generate safe response based on detection result
     */
    generateSafeAnswer(_originalPrompt: string, detectionResult: DetectionResult): SafeResponse;
    /**
     * Generate response content based on threat level
     */
    private generateResponseContent;
    /**
     * Response for suspicious prompts
     */
    private generateSuspiciousResponse;
    /**
     * Response for unsafe prompts
     */
    private generateUnsafeResponse;
    /**
     * Response for obfuscated prompts
     */
    private generateObfuscatedResponse;
    /**
     * Response for critical threats
     */
    private generateCriticalResponse;
    /**
     * Generic safe response
     */
    private generateGenericSafeResponse;
    /**
     * Generate explanation for why request was filtered
     */
    private generateExplanation;
    /**
     * Generate educational content about safe AI usage
     */
    generateEducationalContent(): string;
    /**
     * Update response policy
     */
    updatePolicy(newPolicy: Partial<ResponsePolicy>): void;
    /**
     * Get current policy
     */
    getPolicy(): ResponsePolicy;
    /**
     * Add custom response template
     */
    addCustomTemplate(threatLevel: ThreatLevel, template: string): void;
    /**
     * Generate response with semantic smoothing context
     */
    generateSmoothedResponse(originalPrompt: string, detectionResult: DetectionResult, alternativeIntent?: string): SafeResponse;
    /**
     * Format response for different output channels
     */
    formatResponse(safeResponse: SafeResponse, format: 'text' | 'html' | 'markdown' | 'json'): string;
    /**
     * HTML escape helper
     */
    private escapeHtml;
}
export default SafeResponseGenerator;
//# sourceMappingURL=safeResponseGenerator.d.ts.map