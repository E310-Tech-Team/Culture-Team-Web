import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { BASE_PATH } from "../../src/lib/basePath.ts";
import { BASE_URL } from "./helpers.mts";

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "src");
const PAGES = ["", "/about", "/nominate", "/voting", "/finalists", "/admin", "/admin/nominations", "/admin/staff", "/admin/ballot"];

// Under a base path the rest of the domain is another app, so an address that misses the prefix
// silently asks that app instead. It still works in development, at the root.
describe("base path", () => {
  it("keeps every address in the served pages under the base path", async () => {
    for (const page of PAGES) {
      const response = await fetch(`${BASE_URL}${page}`);
      assert.equal(response.status, 200, `${page || "/"} answers`);
      const html = await response.text();
      const addresses = [...html.matchAll(/(?:\s(?:src|href)="|url\((?:&#x27;|')?)(\/[^"'&)]*)/g)].map((match) => match[1]);
      assert.ok(addresses.length > 0, `${page || "/"} has addresses to check`);
      const outside = addresses.filter((address) => address !== BASE_PATH && !address.startsWith(`${BASE_PATH}/`));
      assert.deepEqual(outside, [], `${page || "/"} links outside ${BASE_PATH || "/"}`);
    }
  });

  it("has no root-relative fetch, image or plain link in the source without withBasePath", async () => {
    const files = (await readdir(SRC, { recursive: true })).filter((name) => /\.tsx?$/.test(name));
    assert.ok(files.length > 0);
    for (const file of files) {
      const source = await readFile(path.join(SRC, file), "utf8");
      const bare = source.match(/fetch\(\s*["'`]\/|\ssrc="\/|url\(['"]?\/|<a\s[^>]*?href="\//g) ?? [];
      assert.deepEqual(bare, [], `${file}: wrap the address in withBasePath()`);
    }
  });
});
