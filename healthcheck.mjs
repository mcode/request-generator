try {
  const url = process.env.VITE_URL || 'http://127.0.0.1:3000';
  const response = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(5000) });
  process.exitCode = response.ok ? 0 : 1;
} catch {
  process.exitCode = 1;
}
