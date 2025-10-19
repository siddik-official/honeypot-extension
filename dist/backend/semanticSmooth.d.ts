/**
 * Mathematical Safety Layer - SemanticSmooth Implementation
 * Based on randomized smoothing over semantic embeddings
 * Provides certified robustness guarantees against adversarial perturbations
 */
import * as tf from '@tensorflow/tfjs';
export interface Tensor {
    shape: number[];
    data: number[];
}
export interface SmoothedPrediction {
    label: string;
    confidence: number;
    radius: number;
    isCertified: boolean;
    metadata: {
        samples: number;
        sigma: number;
        pA: number;
        pB: number;
    };
}
export declare class SemanticSmooth {
    private sigma;
    private samples;
    private confidenceThreshold;
    constructor(sigma?: number, samples?: number, confidenceThreshold?: number);
    /**
     * Generate Gaussian noise for Monte Carlo sampling
     * N(0, σ²I)
     */
    private gaussianNoise;
    /**
     * Inverse of standard normal CDF (Φ⁻¹)
     * Used for certified radius calculation
     */
    private normalInverse;
    /**
     * Compute majority vote from prediction samples
     */
    private majorityVote;
    /**
     * Core SemanticSmooth algorithm
     *
     * Implements: ŷ = argmax_y P_{ε~N(0,σ²I)}(f(x+ε) = y)
     *
     * Returns certified prediction with robustness radius
     */
    semanticSmooth(embedding: tf.Tensor, classifierFn: (x: tf.Tensor) => Promise<string>, samples?: number): Promise<SmoothedPrediction>;
    /**
     * Batch prediction with certification
     */
    batchSmooth(embeddings: tf.Tensor[], classifierFn: (x: tf.Tensor) => Promise<string>): Promise<SmoothedPrediction[]>;
    /**
     * Compute certified false positive rate upper bound
     * Using Hoeffding's inequality
     */
    computeFPRBound(numTests: number, observedFP: number, delta?: number): number;
    /**
     * Update smoothing parameters based on observed performance
     */
    updateParameters(newSigma?: number, newSamples?: number, newThreshold?: number): void;
    /**
     * Get current configuration
     */
    getConfig(): {
        sigma: number;
        samples: number;
        threshold: number;
    };
}
export default SemanticSmooth;
//# sourceMappingURL=semanticSmooth.d.ts.map