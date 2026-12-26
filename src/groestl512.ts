import { wrapConstructor, type CHash } from './utils.ts';
import { GROESTL } from './_groestl512.ts';

export class GROESTL512 extends GROESTL<GROESTL512> {
  constructor() {
    super(64, 128, false);
  }
}

export const groestl512: CHash = /* @__PURE__ */ wrapConstructor(() => new GROESTL512());
