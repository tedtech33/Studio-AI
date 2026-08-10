import { SampleProblem } from '../types';

export const SAMPLE_PROBLEMS: SampleProblem[] = [
  {
    id: 'calc-ibp',
    category: 'Calculus',
    title: 'Integration by Parts',
    latex: '\\int x^2 \\sin(x) \\, dx',
    description: 'A classic product integral requiring repeated integration by parts or LIATE rule choice.',
    difficulty: 'Intermediate',
    samplePrompt: 'Please walk me step-by-step through solving \\int x^2 \\sin(x) dx using integration by parts. Do not give away the full answer.',
  },
  {
    id: 'alg-quadratic',
    category: 'Algebra',
    title: 'Solving Quadratic Equation',
    latex: '2x^2 + 5x - 3 = 0',
    description: 'Solve by factoring or applying the quadratic formula with step 1 motivation.',
    difficulty: 'Beginner',
    samplePrompt: 'Help me solve 2x^2 + 5x - 3 = 0. Show me the first step only and ask me a guiding question.',
  },
  {
    id: 'calc-limit',
    category: 'Calculus',
    title: 'Trigonometric Limit & L\'Hôpital',
    latex: '\\lim_{x \\to 0} \\frac{\\sin(x) - x}{x^3}',
    description: 'Indeterminate form 0/0 limit evaluated using Taylor expansion or L\'Hôpital\'s Rule.',
    difficulty: 'Advanced',
    samplePrompt: 'Walk me through evaluating \\lim_{x \\to 0} \\frac{\\sin(x) - x}{x^3}. What is step 1?',
  },
  {
    id: 'alg-logarithm',
    category: 'Algebra',
    title: 'Logarithmic Equation',
    latex: '\\log_2(x) + \\log_2(x - 2) = 3',
    description: 'Logarithm properties, domain constraints, and solving resulting quadratic equation.',
    difficulty: 'Intermediate',
    samplePrompt: 'Solve \\log_2(x) + \\log_2(x-2) = 3. Walk me through combining the logarithms first.',
  },
  {
    id: 'linalg-eigen',
    category: 'Linear Algebra',
    title: 'Matrix Eigenvalues',
    latex: 'A = \\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}',
    description: 'Find eigenvalues by setting the characteristic polynomial det(A - λI) = 0.',
    difficulty: 'Intermediate',
    samplePrompt: 'Find the eigenvalues of matrix A = [[4, 1], [2, 3]]. Guide me through Step 1: characteristic equation.',
  },
];
