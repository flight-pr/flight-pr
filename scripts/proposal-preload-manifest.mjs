import { readdir, writeFile } from 'node:fs/promises';
async function files(dir) {
 const entries = await readdir(dir, {withFileTypes:true});
 return (await Promise.all(entries.map(e=>e.isDirectory()?files(`${dir}/${e.name}`):[`${dir}/${e.name}`]))).flat();
}
const assets = (await files('.next/static')).filter(p=>/\.(?:js|css|woff2?)$/.test(p)).map(p=>p.replace('.next/','/_next/'));
let images=[];try{images=(await files('public/media/proposals')).map(p=>p.replace('public/','/'));}catch{/* No inline proposal images in this revision. */}
await writeFile('public/proposal-preload.json', JSON.stringify([...assets,...images]));
