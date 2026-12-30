import http from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const project=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dist=path.join(project,'dist');
const audioDir=path.join(dist,'assets','audio');
const manifest=path.join(audioDir,'clips.json');
const source=path.join(project,'audio-source','discussao.mp3');
const port=Number(process.env.PORT||3000);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav'};
function send(res,status,message){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(message))}
function allowedOrigin(req){const o=req.headers.origin;return !o||o==='http://127.0.0.1:'+port||o==='http://localhost:'+port}
async function body(req){let size=0;const parts=[];for await(const c of req){size+=c.length;if(size>30*1024*1024)throw new Error('Seleção muito grande.');parts.push(c)}return JSON.parse(Buffer.concat(parts).toString('utf8'))}
export function validateClip(c){
 if(typeof c.label!=='string'||c.label.length>100||!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<0||c.end>342.4||c.end-c.start<.4||c.end-c.start>20.05||typeof c.wav!=='string'||c.wav.length>1500000)throw new Error('Trecho inválido (0,4–20 segundos).');
 const b=Buffer.from(c.wav,'base64');
 if(b.length<44||b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WAVE'||b.readUInt32LE(4)!==b.length-8||b.toString('ascii',12,16)!=='fmt '||b.readUInt32LE(16)!==16||b.readUInt16LE(20)!==1||b.readUInt16LE(22)!==1||b.readUInt32LE(24)!==22050||b.readUInt16LE(34)!==16||b.toString('ascii',36,40)!=='data'||b.readUInt32LE(40)!==b.length-44)throw new Error('Formato WAV inválido.');
 const duration=(b.length-44)/44100;if(Math.abs(duration-(c.end-c.start))>.03)throw new Error('Duração do áudio não corresponde ao intervalo.');
 return {bytes:b,duration};
}
async function saveClips(req,res){
 if(!allowedOrigin(req))return send(res,403,{error:'Origem não autorizada.'});
 const data=await body(req);if(!Array.isArray(data.clips)||data.clips.length>12)throw new Error('Selecione no máximo 12 trechos.');
 const validated=data.clips.map(c=>({...validateClip(c),start:c.start,end:c.end,label:c.label.trim()||'Trecho'}));
 const id=randomUUID();const target=path.join(audioDir,'selected',id);await mkdir(target,{recursive:true});
 const clips=[];for(let i=0;i<validated.length;i++){const c=validated[i],name='clip-'+String(i+1).padStart(2,'0')+'.wav';await writeFile(path.join(target,name),c.bytes);clips.push({src:'assets/audio/selected/'+id+'/'+name,label:c.label,start:c.start,end:c.end,duration:c.duration})}
 const result={version:1,clips};const temp=path.join(audioDir,'clips-'+id+'.tmp');await writeFile(temp,JSON.stringify(result,null,2)+'\n');await rename(temp,manifest);return send(res,200,result);
}
async function serve(req,res,file){let info;try{info=await stat(file);if(!info.isFile())throw new Error('not a file')}catch{return send(res,404,{error:'Arquivo não encontrado.'})}
 let a=0,b=info.size-1,status=200;const range=req.headers.range;
 if(range){const m=/^bytes=(\d*)-(\d*)$/.exec(range);if(!m||(!m[1]&&!m[2])){res.writeHead(416,{'Content-Range':'bytes */'+info.size});return res.end()}if(!m[1]){a=Math.max(0,info.size-Number(m[2]));}else{a=Number(m[1]);b=m[2]?Math.min(b,Number(m[2])):b}if(a>b||a>=info.size){res.writeHead(416,{'Content-Range':'bytes */'+info.size});return res.end()}status=206}
 const headers={'Content-Type':mime[path.extname(file)]||'application/octet-stream','Content-Length':b-a+1,'Cache-Control':'no-store','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'};if(status===206)headers['Content-Range']='bytes '+a+'-'+b+'/'+info.size;
 res.writeHead(status,headers);if(req.method==='HEAD')return res.end();createReadStream(file,{start:a,end:b}).on('error',()=>res.destroy()).pipe(res);
}
const server=http.createServer(async(req,res)=>{
 try{const url=new URL(req.url,'http://127.0.0.1');if(url.pathname==='/api/audio/clips'&&req.method==='POST')return await saveClips(req,res);if(req.method!=='GET'&&req.method!=='HEAD')return send(res,405,{error:'Método não permitido.'});if(url.pathname==='/source-audio/discussao.mp3')return await serve(req,res,source);
 const relative=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname).replace(/^\/+/, '');const file=path.resolve(dist,relative);if(!file.startsWith(dist+path.sep))return send(res,403,{error:'Caminho inválido.'});return await serve(req,res,file);
 }catch(e){if(!res.headersSent)send(res,400,{error:e.message||'Erro local.'});else res.destroy()}
});
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){server.listen(port,'127.0.0.1',()=>console.log('Gravata ou Caos: http://localhost:'+port+'\nEditor de falas:  http://localhost:'+port+'/audio-editor.html'));server.on('error',e=>{console.error(e.message);process.exitCode=1})}
