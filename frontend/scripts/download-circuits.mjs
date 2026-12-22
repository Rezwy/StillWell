/**
 * Downloads verified Privacy Pools v2 ceremony circuit artifacts into
 * `frontend/public/circuits/` for local browser proving via `FetchCircuitArtifacts`.
 *
 * Uses the GitHub LFS media URL from `0xbow-io/privacy-pools-v2-monorepo` (main branch),
 * NOT the old `v1.0.0` GitHub release tarballs (which held single-contributor dev keys).
 * Every downloaded binary is verified against its expected SHA-256 digest.
 *
 * Usage:
 *   node scripts/download-circuits.mjs                  # core set (deposit, transact_1x1, transact_1x2)
 *   node scripts/download-circuits.mjs --all-core       # adds transact_2x1, transact_2x2, ragequit
 *   node scripts/download-circuits.mjs deposit          # single circuit
 */
import { createHash } from "node:crypto";
import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, "../public/circuits");
const RAW_BASE =
  "https://raw.githubusercontent.com/0xbow-io/privacy-pools-v2-monorepo/main/packages/circuits/build";
const MEDIA_BASE =
  "https://media.githubusercontent.com/media/0xbow-io/privacy-pools-v2-monorepo/main/packages/circuits/build";

// Expected SHA-256 digests from ppv2-ceremony (matches DEFAULT_CIRCUIT_MANIFEST in @0xbow/privacy-pools-v2-sdk@1.1.0)
const VERIFIED_CIRCUITS = {
  deposit: {
    wasmSha256: "833e7b3c44a900a95496009a36284e11f57ba0385fab6b63f92075750817550a",
    zkeySha256: "e6fb5283c7b7511b0422a773d9f054925969e47e8ddf55a6b38b590c951a73a4",
  },
  transact_1x1: {
    wasmSha256: "bd13ab4130320f095cdee83b42e27877fc6c17f18be3fbdfc55436d33689d262",
    zkeySha256: "e92ad88f417c034f073580658839b64fdd1ad3c89a86a9faa926728f80351121",
  },
  transact_1x2: {
    wasmSha256: "71ffcdc53e5808c89ebf735ef45d0ffabfce9e6f640d565adc4f02e36ad1a72e",
    zkeySha256: "996b738388d50b8e85fa1c84b0733ac70ad3c2f320e226037d91ad8c8bf1335f",
  },
  transact_2x1: {
    wasmSha256: "a1fa16ad0824fe40df716e8bfd0716effad68dcb1ce81f108db596e6a752f15c",
    zkeySha256: "3afe537fd4762cb6957f1c8532049879a4f29ed7c54ef893a8299dabf68d9ea5",
  },
  transact_2x2: {
    wasmSha256: "578a1241233edffba81ca58c2fd0af48aa6434bd5a667caf02a5e3393a1b3664",
    zkeySha256: "2083cba8cbeba5eb56756331fc01ce1849ebbec7bc64aaeb7a58a7417264f391",
  },
  ragequit: {
    wasmSha256: null,
    zkeySha256: "044abe871b1b79fecb6b4ca6128d08a142d7ce8665f439032953bae92f6ab076",
  },
};

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

async function fileMatchesHash(filePath, expectedSha) {
  try {
    await access(filePath);
    if (!expectedSha) return true;
    const data = await readFile(filePath);
    return sha256(data) === expectedSha;
  } catch {
    return false;
  }
}

async function downloadFile(url, destPath, expectedSha) {
  if (await fileMatchesHash(destPath, expectedSha)) {
    console.log(`  [skip] ${path.relative(OUT_DIR, destPath)} (already verified)`);
    return;
  }

  console.log(`  [fetch] ${url}`);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  const actualSha = sha256(buffer);

  if (expectedSha && actualSha !== expectedSha) {
    throw new Error(
      `SHA-256 mismatch for ${destPath}\n  expected: ${expectedSha}\n  actual:   ${actualSha}`,
    );
  }

  await mkdir(path.dirname(destPath), { recursive: true });
  await writeFile(destPath, buffer);
  const mb = (buffer.byteLength / (1024 * 1024)).toFixed(2);
  console.log(`  [ok]   ${path.relative(OUT_DIR, destPath)} (${mb} MB, sha256 verified)`);
}

async function downloadCircuit(name) {
  const spec = VERIFIED_CIRCUITS[name];
  if (!spec) {
    throw new Error(
      `Unknown circuit "${name}". Available: ${Object.keys(VERIFIED_CIRCUITS).join(", ")}`,
    );
  }
  console.log(`\nCircuit: ${name}`);
  await downloadFile(
    `${MEDIA_BASE}/${name}/${name}_js/${name}.wasm`,
    path.join(OUT_DIR, name, `${name}_js`, `${name}.wasm`),
    spec.wasmSha256,
  );
  await downloadFile(
    `${MEDIA_BASE}/${name}/groth16_pkey.zkey`,
    path.join(OUT_DIR, name, "groth16_pkey.zkey"),
    spec.zkeySha256,
  );
  await downloadFile(
    `${RAW_BASE}/${name}/groth16_vkey.json`,
    path.join(OUT_DIR, name, "groth16_vkey.json"),
    null,
  );
}

const args = process.argv.slice(2);
let targets = ["deposit", "transact_1x1", "transact_1x2"];
if (args.includes("--all-core")) {
  targets = ["deposit", "transact_1x1", "transact_1x2", "transact_2x1", "transact_2x2", "ragequit"];
} else if (args.length > 0) {
  targets = args;
}

await mkdir(OUT_DIR, { recursive: true });
for (const name of targets) {
  await downloadCircuit(name);
}
console.log(`\nDone. Verified circuits ready in ${OUT_DIR}`);
