import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash, createPublicKey, verify } from 'node:crypto';
import assert from 'node:assert/strict';

const read = (file) => readFileSync(file, 'utf8');
const ids = new Set();
const entries = readdirSync('extensions')
  .filter((file) => file !== 'index.json' && /\.(tern|json)$/.test(file))
  .sort()
  .map((file) => {
    assert(/^[a-z0-9_.-]+$/.test(file));
    const raw = read('extensions/' + file);
    const doc = JSON.parse(raw);
    let manifest = doc;
    if (file.endsWith('.tern')) {
      const { key, payload, signature } = doc;
      const signer = createPublicKey({
        key: { kty: 'OKP', crv: 'Ed25519', x: Buffer.from(key, 'base64').toString('base64url') },
        format: 'jwk',
      });
      assert(verify(null, Buffer.from(payload), signer, Buffer.from(signature, 'base64')));
      const data = JSON.parse(payload);
      manifest = data.manifest;
      if (manifest.id.startsWith('tern.')) assert.equal(key, read('src/release.pub').trim());
      assert.deepEqual(
        manifest,
        JSON.parse(read('plugins/' + file.slice(0, -5) + '/manifest.json')),
      );
      const mod = new WebAssembly.Module(Buffer.from(data.wasm, 'base64'));
      assert.equal(WebAssembly.Module.imports(mod).length, 0);
      for (const name of ['memory', 'tern_alloc', 'tern_run'])
        assert(WebAssembly.Module.exports(mod).some((e) => e.name === name));
    } else assert(['theme', 'widget'].includes(doc.kind));
    const { id, version } = manifest;
    assert(id && !ids.has(id) && manifest.api === 1);
    ids.add(id);
    return {
      file,
      id,
      version,
      minApp: id === 'tern.docker' ? '0.6.5' : '0.6.4',
      sha256: createHash('sha256').update(raw).digest('hex'),
    };
  });
assert(entries.length > 0 && entries.length <= 24);
const out = JSON.stringify({ api: 1, entries }, null, 2) + '\n';
if (process.argv.includes('--write')) writeFileSync('extensions/index.json', out);
else assert.equal(read('extensions/index.json'), out, 'Run npm run plugins:index after packaging');
console.log('Verified', entries.length, 'extensions');
