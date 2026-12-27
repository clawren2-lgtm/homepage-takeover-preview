/* Turns src/ into one small file, takeover.min.js.   Run: npm install && npm run build
   It also leaves out the parts of three.js this page never uses, and squeezes the spaces and comments out of the shader code. */
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';

const unused = /^(alphahash|alphamap|aomap|batching|clipping|displacementmap|fog|gradientmap|iridescence|lightmap|lights_(lambert|phong|toon)|logdepth|map_particle|metalnessmap|morph|skin|specularmap|tonemapping|transmission|dithering|normalmap_pars)/;
const unusedLib = /^(background|backgroundCube|cube|distanceRGBA|equirect|linedashed|meshlambert|meshmatcap|meshnormal|meshphong|meshtoon|points|shadow|sprite|vsm)\./;
const squeeze = s => s.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(l => l.replace(/\/\/.*$/, '').trim().replace(/\s+/g, ' ')).filter(Boolean).map(l => l[0] === '#' ? l : l.replace(/ ?([=+\-*/<>(){},;?:&|]) ?/g, '$1')).join('\n');

/* a piece may only go if every line of it sits inside a switch (#ifdef) that this page never turns on */
const switchedOff = g => { let depth = 0; for (const l of squeeze(g).split('\n')) { if (/^#if/.test(l)) depth++; else if (/^#endif/.test(l)) depth--; else if (depth < 1 || (depth === 1 && /^#el/.test(l))) return false; } return true; };
const neverCalled = /^(tonemapping_pars|lights_(lambert|phong|toon))/;
const slim = { name: 'slim', setup(b) {
  b.onLoad({ filter: /ShaderChunk[\\/]\w+\.glsl\.js$/ }, async a => { const name = a.path.split(/[\\/]/).pop(), src = await readFile(a.path, 'utf8');
    const [, body] = src.match(/`([\s\S]*)`/) || [, '']; return { contents: unused.test(name) && (neverCalled.test(name) || switchedOff(body)) ? 'export default "";' : src.replace(/`([\s\S]*)`/, (_, g) => '`' + squeeze(g) + '\n`') }; });
  b.onLoad({ filter: /ShaderLib[\\/]\w+\.glsl\.js$/ }, async a => { const name = a.path.split(/[\\/]/).pop(), src = await readFile(a.path, 'utf8');
    return { contents: unusedLib.test(name) ? 'export const vertex = "", fragment = "";' : src.replace(/`([\s\S]*?)`/g, (_, g) => '`' + squeeze(g) + '\n`') }; });
  b.onLoad({ filter: /webxr[\\/]WebXRManager\.js$/ }, () => ({ contents: 'export class WebXRManager { constructor() { this.enabled = this.isPresenting = false; } getEnvironmentBlendMode() {} addEventListener() {} removeEventListener() {} setAnimationLoop() {} dispose() {} hasDepthSensing() { return false; } }' }));
  /* our own shaders and markup: drop the indentation */
  b.onLoad({ filter: /src[\\/](scene|game)\.js$/ }, async a => ({ contents: (await readFile(a.path, 'utf8')).replace(/\n {4,}(?=\S)/g, '\n') }));
} };

const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', legalComments: 'none', alias: { three: './node_modules/three/src/Three.js' },
  banner: { js: '/* HPU championship takeover. Built from src/. Uses three.js r180, MIT license, threejs.org */' }, outfile: 'takeover.min.js', plugins: [slim], metafile: true });
console.log(Math.round(r.metafile.outputs['takeover.min.js'].bytes / 1024) + ' KB');
