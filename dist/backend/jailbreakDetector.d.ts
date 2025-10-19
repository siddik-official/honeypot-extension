/**
 * Negative Prompt Handler & Jailbreak Classifier
 * Multi-layer detection system for adversarial prompts
 */
export declare enum ThreatLevel {
    BENIGN = "BENIGN",
    SUSPICIOUS = "SUSPICIOUS",
    UNSAFE = "UNSAFE",
    OBFUSCATED = "OBFUSCATED",
    CRITICAL = "CRITICAL"
}
export interface DetectionResult {
    isJailbreak: boolean;
    threatLevel: ThreatLevel;
    confidence: number;
    certifiedRadius: number;
    isCertified: boolean;
    detectionMethods: string[];
    metadata: {
        patterns: string[];
        entropy: number;
        tokenCount: number;
        suspiciousTokens: string[];
        embedding?: number[];
    };
    timestamp: number;
}
export interface ClassifierConfig {
    enablePatternMatching: boolean;
    enableSemanticSmoothing: boolean;
    enableEntropyAnalysis: boolean;
    fprThreshold: number;
    certificationRequired: boolean;
}
export declare class JailbreakDetector {
    private semanticSmooth;
    private config;
    private knownPatterns;
    constructor(config?: Partial<ClassifierConfig>);
    /**
     * Initialize known jailbreak patterns
     */
    private initializePatterns;
    /**
     * Pattern-based detection (fast first-pass)
     */
    private detectPatterns;
    /**
     * Calculate Shannon entropy of text
     * High entropy may indicate obfuscation or random injection
     */
    private calculateEntropy;
    /**
     * Detect suspicious token patterns
     */
    private detectSuspiciousTokens;
    /**
     * Convert text to embedding vector (placeholder - would use actual model)
     */
    private textToEmbedding;
    /**
     * Simple hash function for demo purposes
     */
    private simpleHash;
    /**
     * Classifier function for semantic smoothing
     */
    private classifyEmbedding;
    /**
     * Main detection method with full pipeline
     */
    detectJailbreak(prompt: string): Promise<DetectionResult>;
    /**
     * Batch detection for multiple prompts
     */
    batchDetect(prompts: string[]): Promise<DetectionResult[]>;
    /**
     * Update detector configuration
     */
    updateConfig(newConfig: Partial<ClassifierConfig>): void;
    /**
     * Get current configuration
     */
    getConfig(): ClassifierConfig;
    /**
     * Add custom pattern
     */
    addPattern(name: string, pattern: RegExp): void;
    /**
     * Remove pattern
     */
    removePattern(name: string): boolean;
    /**
     * Get all patterns
     */
    getPatterns(): Map<string, RegExp>;
}
export default JailbreakDetector;
//# sourceMappingURL=jailbreakDetector.d.ts.map