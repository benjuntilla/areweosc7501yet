export const clamp = (n: number, minimum: number, maximum: number) =>
	Math.min(Math.max(n, minimum), maximum);
