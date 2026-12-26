import { mark } from 'micro-bmark';
import { sha256, sha384, sha512 } from 'hashes-grs/sha2';
import { sha3_256, sha3_512 } from 'hashes-grs/sha3';
import { k12, m14, kmac256 } from 'hashes-grs/sha3-addons';
import { blake2b } from 'hashes-grs/blake2b';
import { blake2s } from 'hashes-grs/blake2s';
import { blake3 } from 'hashes-grs/blake3';
import { ripemd160 } from 'hashes-grs/ripemd160';
import { hmac } from 'hashes-grs/hmac';
import { pbkdf2 } from 'hashes-grs/pbkdf2';
import { hkdf } from 'hashes-grs/hkdf';
import { scrypt } from 'hashes-grs/scrypt';
import { argon2id } from 'hashes-grs/argon2';

function buf(size) {
  return new Uint8Array(size).fill(size % 251);
}

const buffers = [
  // { size: '16B', samples: 1_500_000, data: buf(16) }, // common block size
  { size: '32B', samples: 1_000_000, data: buf(32) },
  // { size: '64B', samples: 1_000_000, data: buf(64) },
  // { size: '1KB', samples: 50_000, data: buf(1024) },
  // { size: '8KB', samples: 10_000, data: buf(1024 * 8) },
  { size: '1MB', samples: 100, data: buf(1024 * 1024) },
];

async function main() {
  const d = buf(32);
  for (let i = 0; i < 100000; i++) sha256(d); // warm-up

  // prettier-ignore
  const hashes = {
    sha256, sha384, sha512, sha3_256, sha3_512, k12, m14, blake2b, blake2s, blake3, ripemd160,
  };
  for (const { size, samples: i, data } of buffers) {
    console.log('# ' + size);
    for (const title in hashes) {
      const hash = hashes[title];
      await mark(title, i, () => hash(data));
    }
    console.log();
  }

  console.log('# MAC');
  const etc = buf(32);
  await mark('hmac(sha256)', 100000, () => hmac(sha256, etc, etc));
  await mark('hmac(sha512)', 100000, () => hmac(sha512, etc, etc));
  await mark('kmac256', 100000, () => kmac256(etc, etc));
  await mark('blake3(key)', 100000, () => blake3(etc, { key: etc }));

  console.log();
  console.log('# KDF');
  const pass = buf(12);
  const salt = buf(14);
  await mark('hkdf(sha256)', 100000, () => hkdf(sha256, salt, pass, etc, 32));
  await mark('blake3(context)', 100000, () => blake3(etc, { context: etc }));
  await mark('pbkdf2(sha256, c: 2 ** 18)', 10, () =>
    pbkdf2(sha256, pass, salt, { c: 2 ** 18, dkLen: 32 })
  );
  await mark('pbkdf2(sha512, c: 2 ** 18)', 5, () =>
    pbkdf2(sha512, pass, salt, { c: 2 ** 18, dkLen: 32 })
  );
  await mark('scrypt(n: 2 ** 18, r: 8, p: 1)', 5, () =>
    scrypt(pass, salt, { N: 2 ** 18, r: 8, p: 1, dkLen: 32 })
  );
  await mark('argon2id(t: 1, m: 256MB)', () =>
    argon2id(pass, salt, { t: 1, m: 256 * 1024, p: 1, dkLen: 32 })
  );
}
main();
