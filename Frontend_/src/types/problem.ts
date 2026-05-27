export type Tag = {
  id: number;
  name: string;
};

export type TestCase = {
  id?: number;
  input: string;
  expectedOutput: string;
  sample: boolean;
};

export type Problem = {
  id: number;
  title: string;
  difficulty: string;
  description: string;
  constraints?: string;
  starterCodeJava?: string;
  starterCodePython?: string;
  hints: string[];
  tags: Tag[];
  testCases: TestCase[];
};

export type ProblemPayload = {
  title: string;
  difficulty: string;
  description: string;
  constraints: string;
  starterCodeJava: string;
  starterCodePython: string;
  hints: string[];
  tags: Array<{ name: string }>;
  testCases: Array<{
    input: string;
    expectedOutput: string;
    sample: boolean;
  }>;
};
