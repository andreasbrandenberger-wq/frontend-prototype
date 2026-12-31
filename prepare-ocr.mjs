// Reproducible local static assets: no downloading, no services and no user data.
import {copyFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url));
const src=join(root,'node_modules'),dest=join(root,'public','ocr');
mkdirSync(dest,{recursive:true});
for(const [from,name] of [
 ['tesseract.js/dist/worker.min.js','worker.min.js'],
 ['tesseract.js-core/tesseract-core-lstm.wasm.js','tesseract-core-lstm.wasm.js'],
 ['@tesseract.js-data/deu/4.0.0_best_int/deu.traineddata.gz','deu.traineddata.gz'],
 ['@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz','eng.traineddata.gz'],
]) copyFileSync(join(src,from),join(dest,name));
console.log('Prepared local German/English OCR assets.');
