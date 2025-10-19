/**
 * Mock TensorFlow.js for testing
 */

export const tensor1d = (data: number[]) => ({
  shape: [data.length],
  data: async () => data,
  array: async () => data,
  add: function(_other: any) {
    return this;
  },
  dispose: () => {}
});

export const randomNormal = (shape: number[], mean: number, stddev: number) => ({
  shape,
  data: async () => new Array(shape[0]).fill(0).map(() => Math.random() * stddev + mean),
  dispose: () => {}
});

export default {
  tensor1d,
  randomNormal
};
