export type RunResult = {
  input: string;
  expected: string;
  output: string;
  passed: boolean;
  totalPassed?: number;
  totalTests?: number;
  title?: string;
};
