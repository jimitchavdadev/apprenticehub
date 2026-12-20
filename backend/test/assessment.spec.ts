import { describe, expect, it } from 'vitest';
import { evaluateCompetencySignOff } from '../src/assessment.service';

describe('ApprenticeHub Rubric Sign-Off', () => {
  it('grants sign-off only when rubric score meets passScore', () => {
    expect(evaluateCompetencySignOff(85, 80)).toBe(true);
    expect(evaluateCompetencySignOff(72, 80)).toBe(false);
  });
});
