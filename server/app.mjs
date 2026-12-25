import http from 'node:http';
import { readFileSync } from 'node:fs';
import { DeliveryError, sanitizeLead, configFromEnv, createBitrixDelivery } from './bitrix.mjs';
const questions = JSON.parse(readFileSync(new URL('../src/features/quiz/questions.json', import.meta.url)));
const channels = {phone:'По телефону', telegram:'В Telegram', whatsapp:'В WhatsApp', max:'В MAX'};
export function prepareLead(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new DeliveryError('Некорректная заявка.',400);
  if (typeof body.name !== 'string' || !body.name.trim() || body.name.length > 80) throw new DeliveryError('Укажите имя.',400);
  if (!Object.hasOwn(channels,body.channel)) throw new DeliveryError('Выберите способ связи.',400);
  const formFields = {};
  for (const q of questions) {
    const index = body.answers?.[q.id];
    if (!Number.isInteger(index) || index < 0 || index >= q.options.length) throw new DeliveryError('Ответьте на все вопросы квиза.',400);
    formFields[q.title] = q.options[index];
  }
  formFields['Способ связи'] = channels[body.channel];
  return sanitizeLead({...body, formId:'new-year-quiz',formName:'Новогодний квиз',formFields});
}
export function createApp({deliver, origin='https://mrk.prav-buro.com', now=Date.now}={}) {
  const windows=new Map();
  return http.createServer(async(req,res)=>{
    const json=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
    if(req.url==='/healthz' && req.method==='GET') return json(200,{ok:true});
    if(req.url!=='/api/leads') return json(404,{error:'Not found'});
    if(req.method!=='POST') return json(405,{error:'Method not allowed'});
    if(req.headers.origin!==origin) return json(403,{error:'Origin rejected'});
    if(!req.headers['content-type']?.startsWith('application/json')) return json(415,{error:'Expected JSON'});
    // Only the private web container can reach this service. It overwrites this header.
    const ip=req.headers['x-real-ip']||req.socket.remoteAddress;
    const time=now();
    for(const [key,value] of windows) if(time-value.start>60000) windows.delete(key);
    const bucket=windows.get(ip)||{start:time,count:0}; windows.set(ip,bucket);
    if(++bucket.count>10) return json(429,{error:'Слишком много попыток. Подождите минуту.'});
    try {
      let body=''; for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>16384) return json(413,{error:'Заявка слишком большая.'});}
      let input;try{input=JSON.parse(body);}catch{return json(400,{error:'Некорректный JSON.'});}
      const lead=prepareLead(input);
      if(!deliver) return json(503,{error:'Отправка заявок временно недоступна.'});
      await deliver(lead); return json(200,{ok:true});
    } catch(error) {
      if(error instanceof DeliveryError) return json(error.status,{error:error.message,code:error.code});
      console.error('Lead delivery failed'); return json(503,{error:'Не удалось подтвердить отправку. Попробуйте ещё раз.'});
    }
  });
}
export function configuredApp(){
  const config=configFromEnv();
  return createApp({deliver:config?createBitrixDelivery({config}):undefined,origin:process.env.PUBLIC_ORIGIN||'https://mrk.prav-buro.com'});
}
