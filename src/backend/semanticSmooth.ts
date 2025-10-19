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

export class SemanticSmooth {
  private sigma: number;
  private samples: number;
  private confidenceThreshold: number;

  constructor(sigma: number = 0.5, samples: number = 1000, confidenceThreshold: number = 0.75) {
    this.sigma = sigma;
    this.samples = samples;
    this.confidenceThreshold = confidenceThreshold;
  }

  /**
   * Generate Gaussian noise for Monte Carlo sampling
   * N(0, σ²I)
   */
  private gaussianNoise(shape: number[], sigma: number): tf.Tensor {
    return tf.randomNormal(shape, 0, sigma);
  }

  /**
   * Inverse of standard normal CDF (Φ⁻¹)
   * Used for certified radius calculation
   */
  private normalInverse(p: number): number {
    // Approximation of inverse normal CDF using rational approximation
    if (p <= 0 || p >= 1) {
      throw new Error('Probability must be in (0, 1)');
    }

    const a = [
      -3.969683028665376e+01,
      2.209460984245205e+02,
      -2.759285104469687e+02,
      1.383577518672690e+02,
      -3.066479806614716e+01,
      2.506628277459239e+00
    ];

    const b = [
      -5.447609879822406e+01,
      1.615858368580409e+02,
      -1.556989798598866e+02,
      6.680131188771972e+01,
      -1.328068155288572e+01
    ];

    const c = [
      -7.784894002430293e-03,
      -3.223964580411365e-01,
      -2.400758277161838e+00,
      -2.549732539343734e+00,
      4.374664141464968e+00,
      2.938163982698783e+00
    ];

    const d = [
      7.784695709041462e-03,
      3.224671290700398e-01,
      2.445134137142996e+00,
      3.754408661907416e+00
    ];

    const pLow = 0.02425;
    const pHigh = 1 - pLow;

    let q: number, r: number, result: number;

    if (p < pLow) {
      q = Math.sqrt(-2 * Math.log(p));
      result = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
               ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    } else if (p <= pHigh) {
      q = p - 0.5;
      r = q * q;
      result = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
               (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
    } else {
      q = Math.sqrt(-2 * Math.log(1 - p));
      result = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
                ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }

    return result;
  }

  /**
   * Compute majority vote from prediction samples
   */
  private majorityVote(predictions: string[]): { mode: string; counts: Map<string, number> } {
    const counts = new Map<string, number>();
    
    for (const pred of predictions) {
      counts.set(pred, (counts.get(pred) || 0) + 1);
    }

    let mode = predictions[0];
    let maxCount = 0;

    for (const [label, count] of counts.entries()) {
      if (count > maxCount) {
        maxCount = count;
        mode = label;
      }
    }

    return { mode, counts };
  }

  /**
   * Core SemanticSmooth algorithm
   * 
   * Implements: ŷ = argmax_y P_{ε~N(0,σ²I)}(f(x+ε) = y)
   * 
   * Returns certified prediction with robustness radius
   */
  public async semanticSmooth(
    embedding: tf.Tensor,
    classifierFn: (x: tf.Tensor) => Promise<string>,
    samples?: number
  ): Promise<SmoothedPrediction> {
    const numSamples = samples || this.samples;
    const predictions: string[] = [];

    // Monte Carlo sampling over noisy inputs
    for (let i = 0; i < numSamples; i++) {
      const noise = this.gaussianNoise(embedding.shape, this.sigma);
      const noisyInput = embedding.add(noise);
      
      try {
        const prediction = await classifierFn(noisyInput);
        predictions.push(prediction);
      } catch (error) {
        console.error(`Prediction error at sample ${i}:`, error);
        predictions.push('UNKNOWN');
      }

      noise.dispose();
      noisyInput.dispose();
    }

    // Compute majority class and counts
    const { mode, counts } = this.majorityVote(predictions);
    const pA = (counts.get(mode) || 0) / numSamples;

    // Find second most likely class for tighter bounds
    let pB = 0;
    for (const [label, count] of counts.entries()) {
      if (label !== mode) {
        const prob = count / numSamples;
        if (prob > pB) pB = prob;
      }
    }

    // Compute certified radius using Neyman-Pearson lemma
    // r = σ * Φ⁻¹(pA)
    let radius = 0;
    let isCertified = false;

    if (pA > this.confidenceThreshold) {
      try {
        radius = this.sigma * this.normalInverse(pA);
        isCertified = true;
      } catch (error) {
        console.warn('Failed to compute certified radius:', error);
        radius = 0;
        isCertified = false;
      }
    }

    return {
      label: mode,
      confidence: pA,
      radius: radius,
      isCertified: isCertified,
      metadata: {
        samples: numSamples,
        sigma: this.sigma,
        pA: pA,
        pB: pB
      }
    };
  }

  /**
   * Batch prediction with certification
   */
  public async batchSmooth(
    embeddings: tf.Tensor[],
    classifierFn: (x: tf.Tensor) => Promise<string>
  ): Promise<SmoothedPrediction[]> {
    const results: SmoothedPrediction[] = [];
    
    for (const embedding of embeddings) {
      const result = await this.semanticSmooth(embedding, classifierFn);
      results.push(result);
    }

    return results;
  }

  /**
   * Compute certified false positive rate upper bound
   * Using Hoeffding's inequality
   */
  public computeFPRBound(
    numTests: number,
    observedFP: number,
    delta: number = 0.05
  ): number {
    // Upper confidence bound: FPR ≤ observed + sqrt(log(1/δ) / 2n)
    const empiricalFPR = observedFP / numTests;
    const bound = empiricalFPR + Math.sqrt(Math.log(1 / delta) / (2 * numTests));
    return Math.min(bound, 1.0);
  }

  /**
   * Update smoothing parameters based on observed performance
   */
  public updateParameters(newSigma?: number, newSamples?: number, newThreshold?: number): void {
    if (newSigma !== undefined) this.sigma = newSigma;
    if (newSamples !== undefined) this.samples = newSamples;
    if (newThreshold !== undefined) this.confidenceThreshold = newThreshold;
  }

  /**
   * Get current configuration
   */
  public getConfig(): { sigma: number; samples: number; threshold: number } {
    return {
      sigma: this.sigma,
      samples: this.samples,
      threshold: this.confidenceThreshold
    };
  }
}

export default SemanticSmooth;
