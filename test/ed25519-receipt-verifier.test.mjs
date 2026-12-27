import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { KNOWN_PUBKEYS, verifyEd25519Hex } from '../ed25519-receipt-verifier.mjs';

test('KNOWN_PUBKEYS has valid 64-char hex Ed25519 keys for agent_arena and compute_wager', () => {
  assert.match(KNOWN_PUBKEYS.agent_arena, /^[0-9a-f]{64}$/);
  assert.match(KNOWN_PUBKEYS.compute_wager, /^[0-9a-f]{64}$/);
});

test('verifyEd25519Hex verifies valid signature and rejects tampered preimage', () => {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const pubkeyHex = publicKey.export({ format: 'der', type: 'spki' }).subarray(-32).toString('hex');
  const preimage = 'compute-wager:v2:propose\nagt_a\nagt_b\n5000000\n0\n3600\n2027-01-01T00:00:00Z';
  const signatureHex = sign(null, Buffer.from(preimage, 'utf8'), privateKey).toString('hex');
  assert.deepEqual(verifyEd25519Hex({ pubkeyHex, signatureHex, preimage }), { ok: true });
  assert.deepEqual(
    verifyEd25519Hex({ pubkeyHex, signatureHex, preimage: preimage + '\ntampered' }),
    { ok: false, error: 'signature_mismatch' },
  );
});
