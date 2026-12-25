import ts from "typescript-eslint";
export default [
  { ignores: ["dist", "review", "node_modules", "test-results"] },
  ...ts.configs.recommended,
];
