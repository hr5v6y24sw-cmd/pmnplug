import {readFile,writeFile,readdir,unlink} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../dist/',import.meta.url);
let html=await readFile(new URL('index.html',root),'utf8');
for(const name of ['style.css','hero-selection.js','app.js','cart.js']){
 const [stem,ext]=[name.slice(0,name.lastIndexOf('.')),name.slice(name.lastIndexOf('.')+1)];
 const data=await readFile(new URL(name,root));
 const hash=createHash('sha256').update(data).digest('hex').slice(0,12);
 const target=`${stem}.${hash}.${ext}`;
 for(const file of await readdir(root)) if(file.startsWith(stem+'.')&&file.endsWith('.'+ext)&&file!==name&&file!==target&&/\.[a-f0-9]{12}\./.test(file)) await unlink(new URL(file,root));
 await writeFile(new URL(target,root),data);
 html=html.replace(new RegExp(`(["'])${stem.replaceAll('-','\\-')}(?:\\.[a-f0-9]{12})?\\.${ext}\\1`,'g'),`"${target}"`);
}
await writeFile(new URL('index.html',root),html);
console.log('Static asset references updated.');
