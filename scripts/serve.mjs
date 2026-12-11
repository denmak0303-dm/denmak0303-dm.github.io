import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname,resolve,sep } from 'node:path'

const root = resolve('docs')
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript',
  '.woff2':'font/woff2', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg',
  '.svg':'image/svg+xml', '.xml':'application/xml', '.csv':'text/csv' }
const port = Number(process.env.PORT ?? 4173)
createServer(async (req,res) => {
  try {
    let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    if (!path.endsWith('/') && !extname(path)) {
      res.writeHead(301, {Location:path+'/'}).end()
      return
    }
    if (path.endsWith('/')) path+='index.html'
    const file=resolve(root,'.'+path)
    if (!file.startsWith(root+sep)) throw Error('Invalid path')
    const data=await readFile(file)
    res.writeHead(200,{'Content-Type':mime[extname(file)] || 'text/plain','Cache-Control':'no-store'}).end(data)
  } catch {
    res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'}).end(await readFile('docs/404.html'))
  }
}).listen(port,'127.0.0.1',()=>console.log(`http://127.0.0.1:${port}/`))
