type Environment = Record<string, unknown>;

export function validateEnvironment(environment: Environment): Environment {
  const required = ['DATABASE_URL', 'JWT_SECRET', 'ADMIN_USERNAME', 'ADMIN_PASSWORD_HASH'];
  const missing = required.filter(
    (key) => typeof environment[key] !== 'string' || environment[key] === '',
  );
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  const jwtSecret = environment.JWT_SECRET as string;
  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long');
  }

  const passwordHash = environment.ADMIN_PASSWORD_HASH as string;
  if (!/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(passwordHash)) {
    throw new Error('ADMIN_PASSWORD_HASH must be a valid bcrypt hash');
  }

  const port = environment.PORT ?? '3000';
  if (!/^\d+$/.test(String(port)) || Number(port) < 1 || Number(port) > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  const ttlDays = environment.SESSION_TTL_DAYS ?? '30';
  if (!/^\d+$/.test(String(ttlDays)) || Number(ttlDays) < 1) {
    throw new Error('SESSION_TTL_DAYS must be a positive integer');
  }

  return {
    ...environment,
    PORT: Number(port),
    SESSION_TTL_DAYS: Number(ttlDays),
  };
}
