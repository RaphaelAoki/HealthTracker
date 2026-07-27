import { calculateBMI } from '../hooks/use-bmi';

describe('calculateBMI', () => {
  it('calculates value correctly', () => {
    // 70 / (1.75^2) = 22.857... → 22.9
    expect(calculateBMI(70, 175).value).toBe(22.9);
  });

  it('rounds to 1 decimal place', () => {
    const result = calculateBMI(80, 180);
    expect(result.value.toString()).toMatch(/^\d+\.\d$/);
  });

  it('classifies Abaixo do peso when BMI < 18.5', () => {
    expect(calculateBMI(50, 175).category).toBe('Abaixo do peso');
  });

  it('classifies Normal when 18.5 ≤ BMI < 25', () => {
    expect(calculateBMI(65, 175).category).toBe('Normal');
    // boundary: exactly 18.5
    const boundary = parseFloat((18.5 * 1.75 * 1.75).toFixed(1));
    expect(calculateBMI(boundary, 175).category).toBe('Normal');
  });

  it('classifies Sobrepeso when 25 ≤ BMI < 30', () => {
    expect(calculateBMI(80, 175).category).toBe('Sobrepeso');
  });

  it('classifies Obesidade when BMI ≥ 30', () => {
    expect(calculateBMI(100, 175).category).toBe('Obesidade');
    // boundary: exactly 30
    const boundary = parseFloat((30 * 1.75 * 1.75).toFixed(1));
    expect(calculateBMI(boundary, 175).category).toBe('Obesidade');
  });
});
