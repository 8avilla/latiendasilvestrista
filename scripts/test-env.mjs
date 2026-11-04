// Entorno para pruebas: carga .env.local y lo redirige a la COPIA de la base (nunca a producción).
// Devuelve un objeto de variables listo para pasar a procesos hijos. Aborta si no puede garantizar que
// la base de destino termina en "_test".
import fs from 'node:fs';

export const TEST_PORT = process.env.TEST_PORT ?? '3091';
export const TEST_DB_SUFFIX = '_test';
export const TEST_BOLD_SECRET = 'e2e-bold-secret';
export const FAKE_BOLD_PORT = process.env.FAKE_BOLD_PORT ?? '3092';

export function buildTestEnv() {
  const env = { ...process.env };
  if (fs.existsSync('.env.local')) {
    for (const line of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && env[m[1]] === undefined) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
  if (!env.DATABASE_URL) throw new Error('DATABASE_URL no está definido (.env.local)');

  const url = new URL(env.DATABASE_URL);
  const prodName = url.pathname.replace(/^\//, '');
  const testName = prodName.endsWith(TEST_DB_SUFFIX) ? prodName : `${prodName}${TEST_DB_SUFFIX}`;
  url.pathname = `/${testName}`;
  env.DATABASE_URL = url.toString();

  // Efectos externos desactivados: sin correos reales, sin Bold real, sin subida a Azure.
  // Bold: claves y servidor de mentira (e2e/fake-bold.ts) para probar firma del webhook y sincronización.
  env.NEXT_PUBLIC_BOLD_API_KEY = 'e2e-bold-key';
  env.BOLD_SECRET_KEY = TEST_BOLD_SECRET;
  env.BOLD_API_URL = `http://127.0.0.1:${FAKE_BOLD_PORT}/v2/payment-voucher`;

  if (process.env.TEST_LIVE_MAIL === '1') {
    // Correo REAL (Mailgun), pero solo hacia una dirección autorizada: MAIL_ONLY_TO descarta cualquier otra.
    const to = process.env.LIVE_EMAIL_TO;
    if (!to || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) throw new Error('TEST_LIVE_MAIL=1 requiere LIVE_EMAIL_TO=<correo>');
    if (!env.MAILGUN_API_KEY || !env.MAILGUN_DOMAIN) throw new Error('Faltan credenciales de Mailgun en .env.local');
    env.MAIL_ONLY_TO = to;
  } else {
    env.MAILGUN_API_KEY = '';
    env.MAILGUN_BASE_URL = 'http://127.0.0.1:9'; // conexión rechazada: ningún correo sale a internet
  }
  env.AZURE_STORAGE_CONNECTION_STRING = '';
  env.PORT = TEST_PORT;
  env.NEXT_DIST_DIR = '.next-test';
  env.NEXT_TELEMETRY_DISABLED = '1';
  env.NODE_ENV = env.NODE_ENV === 'production' ? 'production' : 'development';

  assertTestDb(env.DATABASE_URL);
  return env;
}

export function assertTestDb(uri) {
  const name = new URL(uri).pathname.replace(/^\//, '');
  if (!name.endsWith(TEST_DB_SUFFIX)) {
    throw new Error(`Seguridad: la base "${name}" no termina en "${TEST_DB_SUFFIX}". Abortado.`);
  }
  return name;
}
