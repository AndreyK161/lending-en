import { configuredApp } from './app.mjs';
configuredApp().listen(3000,'0.0.0.0',()=>console.log('Lead API listening on 3000'));
