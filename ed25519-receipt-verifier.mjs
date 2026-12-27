import { createPublicKey, verify } from 'node:crypto';

const ED25519_SPKI_PREFIX = Buffer.from('302a300506032b6570032100', 'hex');

export const KNOWN_PUBKEYS = {
  agent_arena: '28b21241520cf4b69d2764956b1b3e89894a492ed309352ee064f8e55dda75fe',
  compute_wager: 'af88f78cad614009676a1478df394f7751caff6879576f02aacf4edabda52c59',
};

export function verifyEd25519Hex({ pubkeyHex, signatureHex, preimage }) {
  if (!/^[0-9a-f]{64}$/i.test(pubkeyHex)) return { ok: false, error: 'invalid_pubkey_hex' };
  if (!/^[0-9a-f]{128}$/i.test(signatureHex)) return { ok: false, error: 'invalid_signature_hex' };
  const spkiDer = Buffer.concat([ED25519_SPKI_PREFIX, Buffer.from(pubkeyHex, 'hex')]);
  const keyObj = createPublicKey({ key: spkiDer, format: 'der', type: 'spki' });
  const msg = Buffer.isBuffer(preimage) ? preimage : Buffer.from(String(preimage), 'utf8');
  const ok = verify(null, msg, keyObj, Buffer.from(signatureHex, 'hex'));
  return ok ? { ok: true } : { ok: false, error: 'signature_mismatch' };
}
