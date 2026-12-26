import { deepStrictEqual } from 'node:assert';
import { should } from 'micro-should';
import { groestl512 } from '../esm/groestl512.js';
import { groestl256 } from '../esm/groestl256.js';
import { json } from './utils.js';

const groestl512_vectors = json('./vectors/groestl512.json');

should('groestl vectors', () => {
  for (const v of groestl512_vectors) {
    const hash = { groestl512: groestl512, groestl256: groestl256 }[v.hash];
    if (!hash) continue;
    const [input] = [v.in].map((i) => Uint8Array.from(Buffer.from(i)));
    const [exp] = [v.out].map((i) => Uint8Array.from(Buffer.from(i, 'hex')));
    deepStrictEqual(hash(input), exp);
  }
});

should('groestl_2 test', () => {
  const msg =
    'Groestl is an Austrian dish, usually made of leftover potatoes and pork, cut into slice.';
  const actualHash = groestl256(groestl512(msg));
  const expectedHash = Uint8Array.from(
    Buffer.from('55415989225c5c902f5003679a98fac117555890a7c3119ab1d570c89e77b072', 'hex')
  );
  deepStrictEqual(actualHash, expectedHash);
});

should('GROESTL512 inputs are immutable', () => {
  const msg = new Uint8Array([1, 2, 3, 4]);
  groestl512(msg);
  deepStrictEqual(msg, new Uint8Array([1, 2, 3, 4]));
});

should('groestl streaming matches one-shot', () => {
  const msg = new Uint8Array(260).map((_, i) => i & 0xff);
  for (const hash of [groestl256, groestl512]) {
    const oneShot = hash(msg);
    const streamed = hash
      .create()
      .update(msg.subarray(0, 7))
      .update(msg.subarray(7, 130))
      .update(msg.subarray(130))
      .digest();
    deepStrictEqual(streamed, oneShot);
  }
});

should('groestl clone matches fresh instance', () => {
  const msg = new Uint8Array(200).map((_, i) => (i * 7) & 0xff);
  for (const hash of [groestl256, groestl512]) {
    const partial = hash.create().update(msg.subarray(0, 133));
    const clonedResult = partial.clone().update(msg.subarray(133)).digest();
    const expected = hash
      .create()
      .update(msg.subarray(0, 133))
      .update(msg.subarray(133))
      .digest();
    deepStrictEqual(clonedResult, expected);
    deepStrictEqual(partial.update(msg.subarray(133)).digest(), expected);
  }
});

should.runWhen(import.meta.url);
