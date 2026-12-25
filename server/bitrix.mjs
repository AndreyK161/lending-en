
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {join} from 'node:path';
export class DeliveryError extends Error {
 constructor(message,status=502,code='CRM_DELIVERY_FAILED'){super(message);this.status=status;this.code=code;}
}
const text=(v,max=500)=>typeof v==='string'?v.slice(0,max):'';
export function sanitizeLead(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new DeliveryError('Некорректная заявка.',400);
 const id=text(input.requestId,80);
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id))throw new DeliveryError('Обновите страницу и повторите отправку.',400);
 let phone=text(input.phone,40).replace(/[^\d+]/g,'');
 if(phone.startsWith('8')&&phone.length===11)phone='+7'+phone.slice(1);
 if(!phone.startsWith('+'))phone='+'+phone;
 if(input.consent!==true||!/^\+[1-9]\d{9,14}$/.test(phone)||input.website)throw new DeliveryError('Укажите телефон и согласие на обработку данных.',400);
 const attribution={};
 for(const [key,value]of Object.entries(input.attribution||{}))if(/^(utm_\w+|gclid|yclid|fbclid)$/.test(key)&&typeof value==='string')attribution[key]=value.slice(0,500);
 const formFields={};
 for(const [key,value]of Object.entries(input.formFields||{}).slice(0,40))if(typeof value==='string'&&!/^(__proto__|constructor|prototype)$/.test(key))formFields[key.slice(0,100)]=value.slice(0,1000);
 
 return {requestId:id,name:text(input.name,200),phone,consent:true,callbackTime:text(input.callbackTime,100),page:text(input.page,2048),referrer:text(input.referrer,2048),formId:text(input.formId,100),formName:text(input.formName,200),attribution,formFields,submittedAt:new Date().toISOString()};
}
export function configFromEnv(env=process.env){
 const webhook=env.BITRIX_WEBHOOK_URL||'';
 if(!webhook)return null;
 if(!/^https:\/\/[a-z\d-]+\.bitrix24\.(?:ru|com|eu|de|kz|by)\/rest\/\d+\/[a-z\d_-]+\/$/i.test(webhook))throw new DeliveryError('Подключение CRM настроено некорректно.',503,'CRM_CONFIGURATION');
 const statusId=env.BITRIX_LEAD_STATUS_ID||'NEW';
 return {webhook,statusId,assignedById:env.BITRIX_ASSIGNED_BY_ID?Number(env.BITRIX_ASSIGNED_BY_ID):undefined,sourceId:env.BITRIX_SOURCE_ID||undefined};
}
export function makeRestCall(webhook,fetcher=fetch){
 return async(method,params)=>{
  let response,data;
  try{response=await fetcher(new URL(method+'.json',webhook),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(params),signal:AbortSignal.timeout(20000),redirect:'error'});data=await response.json();}
  catch{throw new DeliveryError('Не удалось получить подтверждение от CRM.',502,'CRM_NETWORK');}
  if(!response.ok&&response.status>=500)throw new DeliveryError('Не удалось получить подтверждение от CRM.',502,'CRM_NETWORK');
  if(!response.ok||data.error||data.result===false||data.result==null)throw new DeliveryError('CRM не приняла заявку. Попробуйте позже или позвоните нам.',502,'CRM_API');
  return data.result;
 };
}
export function makeFileStore(directory){
 const path=id=>join(directory,createHash('sha256').update(id).digest('hex')+'.json');
 return {
  async load(id){try{return JSON.parse(await readFile(path(id),'utf8'));}catch(e){if(e.code==='ENOENT')return null;throw e;}},
  async save(id,value){await mkdir(directory,{recursive:true,mode:0o700});const dest=path(id),tmp=dest+'.tmp';await writeFile(tmp,JSON.stringify(value),{mode:0o600});await rename(tmp,dest);}
 };
}
export function leadFields(lead,config,contactId){
 const fields={TITLE:('Заявка с mrk.prav-buro.com — '+(lead.formName||lead.formId||'форма')).slice(0,255),STATUS_ID:config.statusId||'NEW',NAME:lead.name||'Посетитель сайта',PHONE:[{VALUE:lead.phone,VALUE_TYPE:'WORK'}],ORIGINATOR_ID:'mrk.prav-buro.com',ORIGIN_ID:lead.requestId,SOURCE_DESCRIPTION:'Форма сайта mrk.prav-buro.com',COMMENTS:[`Форма: ${lead.formName||lead.formId}`,`Имя: ${lead.name}`,`Телефон: ${lead.phone}`,`Страница: ${lead.page}`,`Переход: ${lead.referrer}`,`Время звонка: ${lead.callbackTime}`,`Согласие на обработку: да`, `Дата отправки: ${lead.submittedAt}`,...Object.entries(lead.attribution).map(([k,v])=>`${k}: ${v}`),...Object.entries(lead.formFields).map(([k,v])=>`${k}: ${v}`)].join('\n').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')};
 for(const key of ['source','medium','campaign','content','term'])if(lead.attribution['utm_'+key])fields['UTM_'+key.toUpperCase()]=lead.attribution['utm_'+key];
 if(contactId)fields.CONTACT_ID=contactId;
 if(config.assignedById)fields.ASSIGNED_BY_ID=config.assignedById;
 if(config.sourceId)fields.SOURCE_ID=config.sourceId;
 return fields;
}
export function createBitrixDelivery({config,call=makeRestCall(config.webhook),store=makeFileStore('.data/submissions')}){
 const pending=new Map();
 async function processLead(lead){
  const fingerprint=createHash('sha256').update(JSON.stringify({...lead,submittedAt:undefined})).digest('hex');
  let record=await store.load(lead.requestId);
  if(record&&record.fingerprint!==fingerprint)throw new DeliveryError('Данные заявки изменились. Обновите страницу.',409,'REQUEST_CONFLICT');
  if(record?.status==='succeeded')return {ok:true,redirect:'/'};
  if(!record){record={lead,fingerprint,status:'received',createdAt:new Date().toISOString()};await store.save(lead.requestId,record);}
  const save=async(status,extra={})=>{Object.assign(record,extra,{status,updatedAt:new Date().toISOString()});await store.save(lead.requestId,record);};
  // Reconcile unknown outcomes instead of blindly repeating a create request.
  if(['deal_pending','deal_unknown'].includes(record.status)){
   const found=await call('crm.deal.list',{filter:{'=ORIGINATOR_ID':'mrk.prav-buro.com','=ORIGIN_ID':lead.requestId},select:['ID']});
   if(found.length){await save('succeeded',{dealId:Number(found[0].ID)});return {ok:true,redirect:'/'};}
   throw new DeliveryError('Заявка сохранена, но подтверждение CRM ещё не получено. Повторите отправку позже или позвоните нам.',503,'CRM_UNCERTAIN');
  }
  if(['lead_pending','lead_unknown'].includes(record.status)){
   const found=await call('crm.lead.list',{filter:{'=ORIGINATOR_ID':'mrk.prav-buro.com','=ORIGIN_ID':lead.requestId},select:['ID']});
   if(found.length){await save('succeeded',{leadId:Number(found[0].ID)});return {ok:true,redirect:'/'};}
   throw new DeliveryError('Заявка сохранена, но подтверждение CRM ещё не получено. Повторите отправку позже или позвоните нам.',503,'CRM_UNCERTAIN');
  }
  await save('lead_pending');
  try{const id=await call('crm.lead.add',{fields:leadFields(lead,config,record.contactId)});if(!Number.isInteger(Number(id))||Number(id)<=0)throw new DeliveryError('CRM не подтвердила создание лида.',502,'CRM_NETWORK');await save('succeeded',{leadId:Number(id)});}
  catch(error){await save(error.code==='CRM_API'?'received':'lead_unknown',{lastError:error.code||'CRM_UNKNOWN'});throw error;}
  return {ok:true,redirect:'/'};
 }
 return async lead=>{
  if(pending.has(lead.requestId)){await pending.get(lead.requestId);const record=await store.load(lead.requestId);const fingerprint=createHash('sha256').update(JSON.stringify({...lead,submittedAt:undefined})).digest('hex');if(record.fingerprint!==fingerprint)throw new DeliveryError('Данные заявки изменились.',409,'REQUEST_CONFLICT');return {ok:true,redirect:'/'};}
  const work=processLead(lead);pending.set(lead.requestId,work);try{return await work;}finally{pending.delete(lead.requestId);}
 };
}
