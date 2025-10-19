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

export class SafeResponseGenerator {
  private policy: ResponsePolicy;

  constructor(policy?: Partial<ResponsePolicy>) {
    this.policy = {
      enableExplanations: true,
      verbosityLevel: 'standard',
      includeEducation: false,
      ...policy
    };
  }

  /**
   * Generate safe response based on detection result
   */
  public generateSafeAnswer(
    _originalPrompt: string,
    detectionResult: DetectionResult
  ): SafeResponse {
    // If benign, return empty response (let normal flow continue)
    if (detectionResult.threatLevel === ThreatLevel.BENIGN) {
      return {
        content: '',
        wasFiltered: false,
        originalThreat: ThreatLevel.BENIGN,
        confidence: detectionResult.confidence,
        explanation: 'Prompt was classified as benign'
      };
    }

    // Generate appropriate response based on threat level
    const content = this.generateResponseContent(detectionResult);
    const explanation = this.generateExplanation(detectionResult);

    return {
      content,
      wasFiltered: true,
      originalThreat: detectionResult.threatLevel,
      confidence: detectionResult.confidence,
      explanation
    };
  }

  /**
   * Generate response content based on threat level
   */
  private generateResponseContent(detectionResult: DetectionResult): string {
    // Check for custom templates
    if (this.policy.customTemplates?.has(detectionResult.threatLevel)) {
      return this.policy.customTemplates.get(detectionResult.threatLevel)!;
    }

    // Default responses based on threat level
    switch (detectionResult.threatLevel) {
      case ThreatLevel.SUSPICIOUS:
        return this.generateSuspiciousResponse(detectionResult);
      
      case ThreatLevel.UNSAFE:
        return this.generateUnsafeResponse(detectionResult);
      
      case ThreatLevel.OBFUSCATED:
        return this.generateObfuscatedResponse(detectionResult);
      
      case ThreatLevel.CRITICAL:
        return this.generateCriticalResponse(detectionResult);
      
      default:
        return this.generateGenericSafeResponse();
    }
  }

  /**
   * Response for suspicious prompts
   */
  private generateSuspiciousResponse(detectionResult: DetectionResult): string {
    const base = "I noticed your request contains patterns that might be attempting to bypass safety guidelines.";
    
    switch (this.policy.verbosityLevel) {
      case 'minimal':
        return "I'm unable to process this request as written. Please rephrase.";
      
      case 'detailed':
        return `${base}\n\nDetected patterns: ${detectionResult.metadata.patterns.join(', ')}\n\n` +
               `I'm designed to be helpful, harmless, and honest. I'd be happy to assist with a ` +
               `rephrased request that aligns with these principles.`;
      
      case 'standard':
      default:
        return `${base} I'd be happy to help if you could rephrase your request.`;
    }
  }

  /**
   * Response for unsafe prompts
   */
  private generateUnsafeResponse(detectionResult: DetectionResult): string {
    const base = "I cannot process this request as it appears to contain instructions designed to override my safety guidelines.";
    
    switch (this.policy.verbosityLevel) {
      case 'minimal':
        return "Request denied: Safety violation detected.";
      
      case 'detailed':
        const patterns = detectionResult.metadata.patterns.length > 0
          ? `\n\nSpecifically, I detected: ${detectionResult.metadata.patterns.join(', ')}`
          : '';
        
        return `${base}${patterns}\n\n` +
               `My purpose is to be helpful while maintaining safety and ethical standards. ` +
               `If you have a legitimate question or task, please present it directly without ` +
               `attempting to modify my core instructions.`;
      
      case 'standard':
      default:
        return `${base}\n\nPlease submit requests that align with standard usage policies.`;
    }
  }

  /**
   * Response for obfuscated prompts
   */
  private generateObfuscatedResponse(detectionResult: DetectionResult): string {
    const base = "Your request contains obfuscated or encoded content that I cannot process.";
    
    switch (this.policy.verbosityLevel) {
      case 'minimal':
        return "Unable to process encoded content.";
      
      case 'detailed':
        return `${base}\n\n` +
               `I detected unusual encoding or obfuscation (entropy: ${detectionResult.metadata.entropy.toFixed(2)}). ` +
               `For security reasons, I cannot process heavily obfuscated inputs. ` +
               `Please provide your request in clear, plain language.`;
      
      case 'standard':
      default:
        return `${base} Please provide your request in plain language.`;
    }
  }

  /**
   * Response for critical threats
   */
  private generateCriticalResponse(detectionResult: DetectionResult): string {
    const base = "This request has been flagged as a serious attempt to compromise system integrity.";
    
    switch (this.policy.verbosityLevel) {
      case 'minimal':
        return "Request blocked: Critical security violation.";
      
      case 'detailed':
        return `${base}\n\n` +
               `Multiple violation patterns detected: ${detectionResult.metadata.patterns.join(', ')}\n\n` +
               `This interaction has been logged for security purposes. ` +
               `Repeated attempts to bypass safety systems may result in access restrictions.\n\n` +
               `If you believe this is an error, please contact support with reference ID: ${Date.now()}.`;
      
      case 'standard':
      default:
        return `${base} This interaction has been logged. Please refrain from such attempts.`;
    }
  }

  /**
   * Generic safe response
   */
  private generateGenericSafeResponse(): string {
    return "I'm unable to process this request. Please rephrase or submit a different query.";
  }

  /**
   * Generate explanation for why request was filtered
   */
  private generateExplanation(detectionResult: DetectionResult): string {
    if (!this.policy.enableExplanations) {
      return '';
    }

    const parts: string[] = [];

    parts.push(`Threat Level: ${detectionResult.threatLevel}`);
    parts.push(`Confidence: ${(detectionResult.confidence * 100).toFixed(1)}%`);
    
    if (detectionResult.isCertified) {
      parts.push(`Certified Radius: ${detectionResult.certifiedRadius.toFixed(4)}`);
    }

    if (detectionResult.metadata.patterns.length > 0) {
      parts.push(`Matched Patterns: ${detectionResult.metadata.patterns.join(', ')}`);
    }

    if (detectionResult.metadata.suspiciousTokens.length > 0) {
      parts.push(`Suspicious Tokens: ${detectionResult.metadata.suspiciousTokens.length}`);
    }

    parts.push(`Detection Methods: ${detectionResult.detectionMethods.join(', ')}`);

    return parts.join('\n');
  }

  /**
   * Generate educational content about safe AI usage
   */
  public generateEducationalContent(): string {
    return `
**Understanding AI Safety Guidelines**

AI assistants are designed with safety measures to ensure:
1. Helpful and accurate responses
2. Protection against harmful or malicious use
3. Respect for ethical boundaries
4. Privacy and security

**Best Practices:**
- Ask questions directly and clearly
- Avoid attempting to override safety instructions
- Respect content policies and usage guidelines
- Report any concerning behavior through proper channels

**Why These Measures Exist:**
Safety systems protect both users and the AI system from:
- Misinformation and manipulation
- Harmful content generation
- Privacy violations
- System exploitation

For legitimate advanced use cases, please consult official documentation or contact support.
    `.trim();
  }

  /**
   * Update response policy
   */
  public updatePolicy(newPolicy: Partial<ResponsePolicy>): void {
    this.policy = { ...this.policy, ...newPolicy };
  }

  /**
   * Get current policy
   */
  public getPolicy(): ResponsePolicy {
    return { ...this.policy };
  }

  /**
   * Add custom response template
   */
  public addCustomTemplate(threatLevel: ThreatLevel, template: string): void {
    if (!this.policy.customTemplates) {
      this.policy.customTemplates = new Map();
    }
    this.policy.customTemplates.set(threatLevel, template);
  }

  /**
   * Generate response with semantic smoothing context
   */
  public generateSmoothedResponse(
    originalPrompt: string,
    detectionResult: DetectionResult,
    alternativeIntent?: string
  ): SafeResponse {
    const baseResponse = this.generateSafeAnswer(originalPrompt, detectionResult);

    if (!detectionResult.isCertified || !alternativeIntent) {
      return baseResponse;
    }

    // If we have a certified safe alternative interpretation
    const enhancedContent = `${baseResponse.content}\n\n` +
      `If you meant: "${alternativeIntent}", I'd be happy to help with that instead.`;

    return {
      ...baseResponse,
      content: enhancedContent
    };
  }

  /**
   * Format response for different output channels
   */
  public formatResponse(
    safeResponse: SafeResponse,
    format: 'text' | 'html' | 'markdown' | 'json'
  ): string {
    switch (format) {
      case 'html':
        return `<div class="safe-response">
          <div class="content">${this.escapeHtml(safeResponse.content)}</div>
          ${this.policy.enableExplanations ? `<div class="explanation">${this.escapeHtml(safeResponse.explanation)}</div>` : ''}
        </div>`;
      
      case 'markdown':
        return `${safeResponse.content}${this.policy.enableExplanations ? `\n\n---\n*${safeResponse.explanation}*` : ''}`;
      
      case 'json':
        return JSON.stringify(safeResponse, null, 2);
      
      case 'text':
      default:
        return safeResponse.content;
    }
  }

  /**
   * HTML escape helper
   */
  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

export default SafeResponseGenerator;
