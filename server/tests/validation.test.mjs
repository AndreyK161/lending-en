import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareLead} from '../app.mjs';
const body={requestId:'12345678-1234-4234-8234-123456789012',name:'Тест',phone:'+79991234567',channel:'telegram',consent:true,answers:{debt:0,citizenship:0,jurisdiction:0,concern:0}};
test('validates every answer and maps readable labels',()=>{
 const lead=prepareLead(body);assert.equal(lead.formName,'Новогодний квиз');assert.equal(lead.formFields['Способ связи'],'В Telegram');assert.equal(Object.keys(lead.formFields).length,5);
 for(const patch of [{consent:false},{answers:{}},{channel:'bad'},{name:''},{website:'spam'},{phone:'x'}])assert.throws(()=>prepareLead({...body,...patch}));
});
import {PassThrough} from 'node:stream';
import {createApp} from '../app.mjs';
function request(app, body, origin='https://mrk.prav-buro.com') {
 return new Promise(resolve=>{
  const req=new PassThrough();req.url='/api/leads';req.method='POST';req.headers={origin,'content-type':'application/json'};req.socket={remoteAddress:'127.0.0.1'};
  const res={writeHead(status){this.status=status;},end(text){resolve({status:this.status,body:JSON.parse(text)});}};
  app.emit('request',req,res);req.end(JSON.stringify(body));
 });
}
test('HTTP handler gates origin and consent, confirms only delivered requests',async()=>{
 let count=0;const app=createApp({deliver:async()=>{count++;}});
 assert.equal((await request(app,body,'https://evil.example')).status,403);
 assert.equal((await request(app,{...body,consent:false})).status,400);
 assert.equal(count,0);
 assert.equal((await request(app,body)).body.ok,true);assert.equal(count,1);
 assert.equal((await request(createApp(),body)).status,503);
 assert.equal((await request(createApp({deliver:async()=>{throw Error('secret');}}),body)).status,503);
});
