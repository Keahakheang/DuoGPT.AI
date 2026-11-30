'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

test('chatbox submits a message to AI and renders its response',async()=>{
 const handlers={};
 const elements=new Map();
 const makeElement=()=>({innerHTML:'',textContent:'',value:'',classList:{add(){},remove(){},toggle(){}},scrollTop:0});
 const getElementById=id=>{
  if(!elements.has(id))elements.set(id,makeElement());
  return elements.get(id);
 };
 const stored={};
 const storage={getItem:key=>stored[key]||null,setItem:(key,value)=>stored[key]=value,removeItem:key=>delete stored[key]};
 const document={body:{classList:{toggle(){}}},getElementById,addEventListener:(name,handler)=>handlers[name]=handler};
 const requests=[];
 const timeouts=[];
 let failTimeout=false;
 const abortSignal={timeout:milliseconds=>{timeouts.push(milliseconds);return AbortSignal.timeout(milliseconds)}};
 const fetch=async(url,options)=>{
  if(url==='/api/status')return {ok:true,json:async()=>({aiConfigured:true,aiProvider:'Test provider'})};
  if(url==='/api/chat'){
   requests.push(JSON.parse(options.body));
   if(failTimeout)throw Object.assign(new Error('signal timed out'),{name:'TimeoutError'});
   return {ok:true,json:async()=>({reply:'Hello! Here is a helpful answer.'})};
  }
  throw new Error(`Unexpected request: ${url}`);
 };
 const context=vm.createContext({document,localStorage:storage,sessionStorage:storage,fetch,setTimeout:()=>1,clearTimeout(){},AbortSignal:abortSignal,URL});
 vm.runInContext(fs.readFileSync(require.resolve('../public/app.js'),'utf8'),context);
 await new Promise(resolve=>setImmediate(resolve));

 getElementById('chat-text').value='How can I compare grocery prices?';
 handlers.submit({target:{id:'chat-form'},preventDefault(){}});
 await new Promise(resolve=>setImmediate(resolve));

 assert.equal(requests.length,1);
 assert.equal(requests[0].message,'How can I compare grocery prices?');
 assert.deepEqual(requests[0].history,[]);
 assert.equal(requests[0].context.savedNoteRequest,false);
 assert.ok(elements.get('right').innerHTML.includes('How can I compare grocery prices?'));
 assert.ok(elements.get('right').innerHTML.includes('Hello! Here is a helpful answer.'));
 assert.equal(vm.runInContext('state.chatPending',context),false);
 assert.equal(timeouts[0],210000);

 failTimeout=true;
 getElementById('chat-text').value='Compare price of milk';
 handlers.submit({target:{id:'chat-form'},preventDefault(){}});
 await new Promise(resolve=>setImmediate(resolve));
 assert.ok(elements.get('right').innerHTML.includes('AI response timed out. Please try again with a more specific request.'));
 assert.equal(vm.runInContext('state.chatPending',context),false);

 failTimeout=false;
 await vm.runInContext("requestAIReply('groceries',[],{savedNoteCategory:'grocery-finding'})",context);
 await vm.runInContext("requestAIReply('budget',[],{budgetEstimate:true})",context);
 assert.deepEqual(timeouts,[210000,210000,330000,330000]);
});
