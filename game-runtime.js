const manifest = await (await fetch(new URL('./assets.json', import.meta.url), { cache: 'no-store' })).json();
let b64 = '';
for (let i = 1; i <= manifest.runtime.parts; i++) {
  const r = await fetch(new URL('./assets/runtime.b64.' + i, import.meta.url), { cache: 'no-store' });
  if (!r.ok) throw new Error('runtime part ' + i);
  b64 += await r.text();
}
const bin = Uint8Array.from(atob(b64.replace(/\s+/g, '')), (c) => c.charCodeAt(0));
const ds = new DecompressionStream('gzip');
const code = await new Response(new Blob([bin]).stream().pipeThrough(ds)).text();
await import(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
