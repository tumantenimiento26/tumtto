// Copia a `public/face-models/` los modelos que el checador carga en el navegador (Human: detector, malla, descriptor,
// antispoof y liveness). No van en git (~10 MB): salen de node_modules antes de `dev` y de `build` (`predev` /
// `prebuild`), no en `postinstall`, que no corre igual en todos los hosting.
import { cpSync, mkdirSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const models = new URL('node_modules/@vladmandic/human/models/', root);
const dest = new URL('public/face-models/', root);
mkdirSync(dest, { recursive: true });
const used = readdirSync(models).filter(f => /^(blazeface|facemesh|faceres|antispoof|liveness)\./.test(f));
for (const f of used) cpSync(new URL(f, models), new URL(f, dest));
console.log(`copy-face-models — ${used.length} archivos del rostro en public/face-models/`);
