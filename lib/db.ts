import { neon } from "@neondatabase/serverless";

type NeonQuery = ReturnType<typeof neon>;

let cachedSql: NeonQuery | undefined;

/**
 * Cliente HTTP de Neon. Se crea una sola vez por instancia de función.
 * La conexión pooled de Neon funciona bien con el driver serverless.
 */
export function getSql(): NeonQuery {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error(
      "Falta la variable de entorno DATABASE_URL. Revisa .env.example y tu configuración en Vercel.",
    );
  }

  cachedSql ??= neon(databaseUrl);
  return cachedSql;
}
