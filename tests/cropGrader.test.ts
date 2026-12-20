import { describe, expect, it } from 'vitest';
import {
  classifyCropImageFromPixels,
  generateSyntheticCropSample,
  run40ImageBenchmark,
} from '../src/logic/cropGrader';

describe('R3 Crop Photo Quality Classifier (2 Grades)', () => {
  it('achieves >= 80% accuracy across the 40-image validation benchmark', () => {
    const summary = run40ImageBenchmark();
    expect(summary.totalImages).toBe(40);
    expect(summary.accuracyPercent).toBeGreaterThanOrEqual(80);
    expect(summary.passedThreshold80).toBe(true);
    expect(summary.gradeAPrecision).toBeGreaterThanOrEqual(80);
    expect(summary.gradeBPrecision).toBeGreaterThanOrEqual(80);
  });

  it('produces localized summaries for Grade A and Grade B samples', () => {
    const gradeAPixels = generateSyntheticCropSample('Grade A', 1);
    const resA = classifyCropImageFromPixels(gradeAPixels);
    expect(resA.grade).toBe('Grade A');
    expect(resA.confidence).toBeGreaterThanOrEqual(68);
    expect(resA.summaryTe.length).toBeGreaterThan(10);
    expect(resA.summaryHi.length).toBeGreaterThan(10);

    const gradeBPixels = generateSyntheticCropSample('Grade B', 25);
    const resB = classifyCropImageFromPixels(gradeBPixels);
    expect(resB.grade).toBe('Grade B');
  });
});
