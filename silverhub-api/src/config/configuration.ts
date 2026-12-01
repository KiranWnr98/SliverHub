function positiveInteger(
  value: string | undefined,
  fallback: number,
  name: string,
): number {
  const parsed = Number(value ?? fallback);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    throw new Error(`${name} must be a positive integer.`);
  }
  return parsed;
}

export default () => ({
  port: positiveInteger(process.env.PORT, 5000, 'PORT'),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  metalchartsApiKey: process.env.METALCHARTS_API_KEY ?? '',
  corsOrigin:
    process.env.CORS_ORIGIN ?? 'http://localhost:5173,http://localhost:5174',
});
