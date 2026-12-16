import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getDatabasePoolOptions } from "../../src/lib/db.ts";

describe("PostgreSQL connection TLS settings", () => {
  it("uses the supplied CA certificate and removes sslmode from the pooler URL", () => {
    const connectionString = "postgresql://test-user:test-password@aws-test.pooler.supabase.com:6543/postgres?sslmode=require&supa=base-pooler.x";
    const caCertificate = "-----BEGIN CERTIFICATE-----\\nlocal-test-certificate\\n-----END CERTIFICATE-----\\n";

    const options = getDatabasePoolOptions(connectionString, caCertificate, false);
    const url = new URL(options.connectionString);

    assert.equal(url.hostname, "aws-test.pooler.supabase.com");
    assert.equal(url.searchParams.has("sslmode"), false);
    assert.equal(url.searchParams.get("supa"), "base-pooler.x");
    assert.deepEqual(options.ssl, {
      ca: "-----BEGIN CERTIFICATE-----\nlocal-test-certificate\n-----END CERTIFICATE-----\n",
      rejectUnauthorized: true,
    });
  });

  it("keeps normal connection-string behavior when no custom CA is configured", () => {
    const connectionString = "postgresql://test-user:test-password@localhost:5432/test?sslmode=require";

    const options = getDatabasePoolOptions(connectionString, undefined, false);

    assert.equal(options.connectionString, connectionString);
    assert.equal(options.ssl, undefined);
  });
});
