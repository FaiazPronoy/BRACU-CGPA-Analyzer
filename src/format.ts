import { GRADE_POINTS, isLetter } from './engine/grades';

export const two = (v: number) => v.toFixed(2);
// a letter grade with its points, "A (4.00)"; P, I and W carry no points
export const withPoints = (g: string) => (isLetter(g) ? `${g} (${GRADE_POINTS[g].toFixed(2)})` : g);
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const signed = (hundredths: number) => `${hundredths > 0 ? '+' : '−'}${two(Math.abs(hundredths) / 100)}`;
export const signedValue = (v: number) => `${v > 0 ? '+' : '−'}${two(Math.abs(v))}`;
