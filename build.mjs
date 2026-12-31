import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {minify} from 'terser'

// Preserve cross-script bindings. Script hashes are refreshed on each build.
const scripts=new Set()
for(const path of ['index','kirim/index','kirim/rekap/index','kelola/index']){
 const page=await readFile('dist/'+path+'.html','utf8')
 for(const [,code] of page.matchAll(/<script>([\s\S]*?)<\/script>/g)){
  scripts.add("'sha256-"+createHash('sha256').update(code.replace(/\r\n?/g,'\n')).digest('base64')+"'")
 }
}
const path='dist/_headers'
const headers=await readFile(path,'utf8')
await writeFile(path,headers.replace(/script-src [^;]+;/,"script-src 'self' https://open.spotify.com https://open.spotifycdn.com "+[...scripts].join(' ')+";"))
if(!process.argv.includes('--headers-only')){
 for(const name of ['party','gifts','ink','notice']){
  const file='dist/'+name+'.js'
  const {code}=await minify(await readFile(file,'utf8'),{compress:false,mangle:{toplevel:false},format:{comments:/^!/}})
  await writeFile(file,code+'\n')
 }
}
