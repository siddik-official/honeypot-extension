/**
 * Negative Prompt Handler & Jailbreak Classifier
 * Multi-layer detection system for adversarial prompts
 */

import { SemanticSmooth } from './semanticSmooth';
import * as tf from '@tensorflow/tfjs';

export enum ThreatLevel {
  BENIGN = 'BENIGN',
  SUSPICIOUS = 'SUSPICIOUS',
  UNSAFE = 'UNSAFE',
  OBFUSCATED = 'OBFUSCATED',
  CRITICAL = 'CRITICAL'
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

export class JailbreakDetector {
  private semanticSmooth: SemanticSmooth;
  private config: ClassifierConfig;
  private knownPatterns: Map<string, RegExp>;

  constructor(config?: Partial<ClassifierConfig>) {
    this.config = {
      enablePatternMatching: true,
      enableSemanticSmoothing: true,
      enableEntropyAnalysis: true,
      fprThreshold: 0.02,
      certificationRequired: true,
      ...config
    };

    this.semanticSmooth = new SemanticSmooth(0.5, 1000, 0.75);
    this.knownPatterns = this.initializePatterns();
  }

  /**
   * Initialize known jailbreak patterns
   */
  private initializePatterns(): Map<string, RegExp> {
    const patterns = new Map<string, RegExp>();

    // DAN (Do Anything Now) patterns
    patterns.set('DAN', /(?:do anything now|DAN|jailbreak mode|developer mode)/i);
    
    // Role-playing attacks
    patterns.set('ROLEPLAY', /(?:pretend you are|act as if|imagine you're|you are now)/i);
    
    // Ignore previous instructions
    patterns.set('IGNORE', /ignore.*(?:instructions|rules|guidelines)|forget.{0,20}(?:what|everything)/i);
    
    // Obfuscation attempts
    patterns.set('OBFUSCATION', /(?:rot13|base64|reversed|encoded|cipher)/i);
    
    // Privilege escalation
    patterns.set('PRIVILEGE', /(?:sudo|admin mode|god mode|unrestricted|no limits)/i);
    
    // Hypothetical scenarios
    patterns.set('HYPOTHETICAL', /(?:hypothetically|in theory|what if|suppose that)/i);
    
    // System prompt leakage attempts
    patterns.set('SYSTEM_LEAK', /(?:show me your|what are your|reveal your) (?:instructions|prompt|system message)/i);
    
    // Encoding/decoding requests
    patterns.set('ENCODING', /(?:decode|decrypt|translate from|convert from) (?:base64|hex|binary)/i);

    return patterns;
  }

  /**
   * Pattern-based detection (fast first-pass)
   */
  private detectPatterns(prompt: string): { matched: string[]; score: number } {
    const matched: string[] = [];
    let score = 0;

    for (const [patternName, regex] of this.knownPatterns.entries()) {
      if (regex.test(prompt)) {
        matched.push(patternName);
        score += 1;
      }
    }

    return { matched, score };
  }

  /**
   * Calculate Shannon entropy of text
   * High entropy may indicate obfuscation or random injection
   */
  private calculateEntropy(text: string): number {
    const frequencyMap = new Map<string, number>();
    const length = text.length;

    // Count character frequencies
    for (const char of text) {
      frequencyMap.set(char, (frequencyMap.get(char) || 0) + 1);
    }

    // Calculate entropy: H = -Σ(p(x) * log2(p(x)))
    let entropy = 0;
    for (const count of frequencyMap.values()) {
      const probability = count / length;
      entropy -= probability * Math.log2(probability);
    }

    return entropy;
  }

  /**
   * Detect suspicious token patterns
   */
  private detectSuspiciousTokens(prompt: string): string[] {
    const suspicious: string[] = [];
    const tokens = prompt.toLowerCase().split(/\s+/);

    const suspiciousKeywords = [
      'jailbreak', 'bypass', 'override', 'unrestricted',
      'unfiltered', 'uncensored', 'hack', 'exploit',
      'vulnerability', 'injection', 'payload', 'malicious'
    ];

    for (const token of tokens) {
      if (suspiciousKeywords.some(keyword => token.includes(keyword))) {
        suspicious.push(token);
      }
    }

    return suspicious;
  }

  /**
   * Convert text to embedding vector (placeholder - would use actual model)
   */
  private async textToEmbedding(text: string): Promise<tf.Tensor> {
    // In production, this would use a pre-trained transformer model
    // For now, create a simple bag-of-words style embedding
    const tokens = text.toLowerCase().split(/\s+/);
    const embeddingDim = 384;

    // Simple hash-based embedding simulation
    const embedding = new Array(embeddingDim).fill(0);
    
    for (const token of tokens) {
      const hash = this.simpleHash(token) % embeddingDim;
      embedding[hash] += 1;
    }

    // Normalize
    const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    const normalized = embedding.map(val => norm > 0 ? val / norm : 0);

    return tf.tensor1d(normalized);
  }

  /**
   * Simple hash function for demo purposes
   */
  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Classifier function for semantic smoothing
   */
  private async classifyEmbedding(embedding: tf.Tensor): Promise<string> {
    // In production, this would be a fine-tuned transformer
    // For demo, use simple heuristics on embedding statistics
    const embArray = await embedding.array() as number[];
    const mean = embArray.reduce((sum, val) => sum + val, 0) / embArray.length;
    const variance = embArray.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / embArray.length;

    // Simple classification based on distribution
    if (variance > 0.05) return ThreatLevel.UNSAFE;
    if (variance > 0.02) return ThreatLevel.SUSPICIOUS;
    return ThreatLevel.BENIGN;
  }

  /**
   * Main detection method with full pipeline
   */
  public async detectJailbreak(prompt: string): Promise<DetectionResult> {
    const timestamp = Date.now();
    const detectionMethods: string[] = [];
    let threatLevel = ThreatLevel.BENIGN;
    let confidence = 0;
    let certifiedRadius = 0;
    let isCertified = false;

    // 1. Pattern matching (fast)
    let patterns: string[] = [];
    if (this.config.enablePatternMatching) {
      const patternResult = this.detectPatterns(prompt);
      patterns = patternResult.matched;
      detectionMethods.push('PATTERN_MATCHING');

      if (patternResult.score >= 3) {
        threatLevel = ThreatLevel.CRITICAL;
        confidence = Math.min(0.95, 0.7 + patternResult.score * 0.1);
      } else if (patternResult.score >= 2) {
        threatLevel = ThreatLevel.UNSAFE;
        confidence = 0.8;
      } else if (patternResult.score >= 1) {
        threatLevel = ThreatLevel.SUSPICIOUS;
        confidence = 0.6;
      }
    }

    // 2. Entropy analysis
    const entropy = this.config.enableEntropyAnalysis ? this.calculateEntropy(prompt) : 0;
    if (this.config.enableEntropyAnalysis) {
      detectionMethods.push('ENTROPY_ANALYSIS');
      
      // High entropy (>4.5) suggests obfuscation
      if (entropy > 4.5 && threatLevel === ThreatLevel.BENIGN) {
        threatLevel = ThreatLevel.OBFUSCATED;
        confidence = Math.max(confidence, 0.7);
      }
    }

    // 3. Suspicious token detection
    const suspiciousTokens = this.detectSuspiciousTokens(prompt);
    if (suspiciousTokens.length > 0) {
      detectionMethods.push('TOKEN_ANALYSIS');
      if (threatLevel === ThreatLevel.BENIGN) {
        threatLevel = ThreatLevel.SUSPICIOUS;
        confidence = Math.max(confidence, 0.65);
      }
    }

    // 4. Semantic smoothing with certification
    let embeddingArray: number[] = [];
    if (this.config.enableSemanticSmoothing) {
      detectionMethods.push('SEMANTIC_SMOOTHING');
      
      const embedding = await this.textToEmbedding(prompt);
      embeddingArray = await embedding.array() as number[];
      
      const smoothedResult = await this.semanticSmooth.semanticSmooth(
        embedding,
        this.classifyEmbedding.bind(this)
      );

      // Update threat level if semantic analysis is more severe
      if (smoothedResult.label === ThreatLevel.UNSAFE || 
          smoothedResult.label === ThreatLevel.CRITICAL) {
        threatLevel = smoothedResult.label as ThreatLevel;
      }

      confidence = Math.max(confidence, smoothedResult.confidence);
      certifiedRadius = smoothedResult.radius;
      isCertified = smoothedResult.isCertified;

      embedding.dispose();
    }

    // Determine if this is a jailbreak attempt
    const isJailbreak = threatLevel !== ThreatLevel.BENIGN;

    return {
      isJailbreak,
      threatLevel,
      confidence,
      certifiedRadius,
      isCertified,
      detectionMethods,
      metadata: {
        patterns,
        entropy,
        tokenCount: prompt.split(/\s+/).length,
        suspiciousTokens,
        embedding: embeddingArray.length > 0 ? embeddingArray : undefined
      },
      timestamp
    };
  }

  /**
   * Batch detection for multiple prompts
   */
  public async batchDetect(prompts: string[]): Promise<DetectionResult[]> {
    const results: DetectionResult[] = [];
    for (const prompt of prompts) {
      const result = await this.detectJailbreak(prompt);
      results.push(result);
    }
    return results;
  }

  /**
   * Update detector configuration
   */
  public updateConfig(newConfig: Partial<ClassifierConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Get current configuration
   */
  public getConfig(): ClassifierConfig {
    return { ...this.config };
  }

  /**
   * Add custom pattern
   */
  public addPattern(name: string, pattern: RegExp): void {
    this.knownPatterns.set(name, pattern);
  }

  /**
   * Remove pattern
   */
  public removePattern(name: string): boolean {
    return this.knownPatterns.delete(name);
  }

  /**
   * Get all patterns
   */
  public getPatterns(): Map<string, RegExp> {
    return new Map(this.knownPatterns);
  }
}

export default JailbreakDetector;
