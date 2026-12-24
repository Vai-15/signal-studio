const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const port = Number(process.env.PORT || 3000);
http.createServer((req,res)=>{
  if(req.method!=='GET'||!['/','/index.html'].includes(new URL(req.url,'http://localhost').pathname)){res.writeHead(404);return res.end('Not found');}
  fs.readFile(path.join(__dirname,'index.html'),(err,data)=>{
    if(err){res.writeHead(500);return res.end('Could not load app');}
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(data);
  });
}).listen(port,()=>console.log('Signal Studio running at http://localhost:'+port));
