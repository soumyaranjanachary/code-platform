import type { Problem, TestCase } from "./problem";

export type ProblemFormData = {
  title: string;
  difficulty: string;
  description: string;
  constraints: string[];
  starterCodeJava: string;
  starterCodePython: string;
  hints: string[];
  tags: string[];
  testCases: TestCase[];
};

export const createTestCase = (sample: boolean): TestCase => ({
  input: "",
  expectedOutput: "",
  sample,
});

export const splitConstraints = (constraints?: string) =>
  constraints && constraints.trim() ? constraints.split("\n") : [""];

export const joinConstraints = (constraints: string[]) =>
  constraints.filter((constraint) => constraint.trim() !== "").join("\n");

export const toProblemFormData = (problem?: Partial<Problem>): ProblemFormData => ({
  title: problem?.title || "",
  difficulty: problem?.difficulty || "Easy",
  description: problem?.description || "",
  constraints: splitConstraints(problem?.constraints),
  starterCodeJava: problem?.starterCodeJava || "",
  starterCodePython: problem?.starterCodePython || "",
  hints: problem?.hints || [],
  tags: problem?.tags?.map((tag) => tag.name) || [],
  testCases:
    problem?.testCases && problem.testCases.length > 0
      ? problem.testCases.map((testCase) => ({
          id: testCase.id,
          input: testCase.input || "",
          expectedOutput: testCase.expectedOutput || "",
          sample: Boolean(testCase.sample),
        }))
      : [createTestCase(true)],
});
