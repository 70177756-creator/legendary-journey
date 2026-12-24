import { writeFile, copyFile, mkdir } from 'node:fs/promises'
import { build } from 'esbuild'
import { home } from '../src/home.mjs'
import { robots, sitemap } from '../src/layout.mjs'
import { documentPage } from '../src/document.mjs'

await mkdir('public/fonts',{recursive:true})
const font = 'node_modules/@fontsource-variable/inter/'
await copyFile(font+'files/inter-latin-wght-normal.woff2','public/fonts/inter.woff2')
await copyFile(font+'LICENSE','public/fonts/OFL.txt')
await build({entryPoints:['src/arm.js'],bundle:true,format:'esm',outfile:'public/arm.js',minify:true,target:'es2020'})
await copyFile('node_modules/three/LICENSE','public/three-license.txt')
const files = {
  'index.html':home,'cv.html':documentPage(true),'resume.html':documentPage(false),
  'robots.txt':robots,'sitemap.xml':sitemap
}
for (const [name,body] of Object.entries(files)) {
  await writeFile('public/'+name,body.replace(/[ \t]+$/gm,''))
}
console.log('Built homepage, résumé, CV, metadata and lazy 3D module.')
