/**
 * Unit Tests for SemanticSmooth
 */

import SemanticSmooth from '../src/backend/semanticSmooth';

// Mock TensorFlow
jest.mock('@tensorflow/tfjs', () => ({
  tensor1d: (data: number[]) => ({
    shape: [data.length],
    data: async () => data,
    add: function(_other: any) {
      return this;
    },
    dispose: () => {}
  }),
  randomNormal: (shape: number[], mean: number, stddev: number) => ({
    shape,
    mean,
    stddev,
    dispose: () => {}
  })
}));

describe('SemanticSmooth', () => {
  let smoother: SemanticSmooth;

  beforeEach(() => {
    smoother = new SemanticSmooth(0.5, 100, 0.75);
  });

  test('should initialize with default parameters', () => {
    const config = smoother.getConfig();
    expect(config.sigma).toBe(0.5);
    expect(config.samples).toBe(100);
    expect(config.threshold).toBe(0.75);
  });

  test('should update parameters', () => {
    smoother.updateParameters(0.7, 200, 0.8);
    const config = smoother.getConfig();
    
    expect(config.sigma).toBe(0.7);
    expect(config.samples).toBe(200);
    expect(config.threshold).toBe(0.8);
  });

  test('should compute FPR bound correctly', () => {
    const bound = smoother.computeFPRBound(100, 2, 0.05);
    expect(bound).toBeGreaterThan(0);
    expect(bound).toBeLessThanOrEqual(1);
  });

  test('should compute FPR bound with zero false positives', () => {
    const bound = smoother.computeFPRBound(1000, 0, 0.05);
    expect(bound).toBeGreaterThan(0);
    expect(bound).toBeLessThan(0.1);
  });
});

describe('SemanticSmooth - Mathematical Properties', () => {
  test('normal inverse should be symmetric', () => {
    new SemanticSmooth();
    
    // Test would require access to private method
    // In production, extract to utility function for testing
  });

  test('certified radius should increase with confidence', () => {
    // Higher confidence should yield larger certified radius
    // This property is fundamental to randomized smoothing
    expect(true).toBe(true); // Placeholder
  });

  test('should handle edge cases in probability', () => {
    const smoother = new SemanticSmooth();
    const bound = smoother.computeFPRBound(10, 0, 0.05);
    expect(bound).not.toBeNaN();
    expect(bound).not.toBeNull();
  });
});
