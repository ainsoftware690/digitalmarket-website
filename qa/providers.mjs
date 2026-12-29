// Compile the actual route handlers into an isolated temporary directory.
// The real Resend SDK runs against an in-memory fetch stub. No network calls.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { strict as assert } from "node:assert";
import ts from "typescript";
const tmp = mkdtempSync(process.cwd()+"/.provider-test-");
const load = createRequire(import.meta.url);
process.on("exit",()=>rmSync(tmp,{recursive:true,force:true}));
for (const path of ["lib/site","lib/proof","lib/markets","app/api/contact/route","app/api/chat/route"]) {
  const file=path.endsWith("/route") ? path.split("/")[2] : path.split("/")[1];
  const source=readFileSync("src/"+path+".ts","utf8").replaceAll(/@\/lib\/(\w+)/g,"./$1.cjs");
  writeFileSync(tmp+"/"+file+".cjs",ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText);
}
for(const key of ["CHAT_PROVIDER","GROQ_API_KEY","XAI_API_KEY","GROK_API_KEY","RECAPTCHA_SECRET_KEY","RESEND_API_KEY"]) delete process.env[key];
const chat=load(tmp+"/chat.cjs").POST;
const contact=load(tmp+"/contact.cjs").POST;
const calls=[];
let mode="ok";
globalThis.fetch=async (url,init)=>{
  const body=JSON.parse(init.body);
  calls.push({url,body,auth:new Headers(init.headers).get("Authorization")});
  if(mode==="busy") return Response.json({error:"private provider error"},{status:429});
  if(mode==="bad") return Response.json({});
  if(url==="https://api.x.ai/v1/responses") return Response.json({output:[{type:"reasoning"},{type:"message",content:[{type:"output_text",text:"Grok OK"}]}]});
  if(url==="https://api.groq.com/openai/v1/chat/completions") return Response.json({choices:[{message:{content:"Groq OK"}}]});
  assert.equal(url,"https://api.resend.com/emails");
  if (mode==="fail" || (mode==="receipt" && body.to[0]==="customer@example.com"))
    return Response.json({name:"bad_request",message:"mock"},{status:400});
  return Response.json({id:"mock-id"});
};
const post=(route,body)=>route(new Request("http://localhost/api/test",{method:"POST",body:JSON.stringify(body)}));
const history={messages:[{role:"user",content:"Website prices?"}]};
assert.equal((await post(chat,history)).status,503);
process.env.XAI_API_KEY="dummy-xai";
assert.equal((await (await post(chat,history)).json()).reply,"Grok OK");
assert.equal(calls[0].auth,"Bearer dummy-xai");
assert.equal(calls[0].body.store,false);
assert.ok(calls[0].body.input[0].content.includes("ReservationKart"));
process.env.GROQ_API_KEY="dummy-groq";
process.env.CHAT_PROVIDER="groq";
assert.equal((await (await post(chat,history)).json()).reply,"Groq OK");
assert.equal(calls.at(-1).auth,"Bearer dummy-groq");
mode="busy";
assert.equal((await post(chat,history)).status,429);
mode="bad";
assert.equal((await post(chat,history)).status,502);
console.log("PASS chat routing, isolated keys, no xAI storage request, missing key, busy and empty reply");
calls.length=0;
mode="ok";
const lead={name:"Test Client", email:"customer@example.com",message:"Please discuss a website."};
assert.equal((await post(contact,lead)).status,503);
Object.assign(process.env,{RESEND_API_KEY:"dummy-resend",RESEND_TO_EMAIL:"desk@example.com",RESEND_FROM_EMAIL:"sender@example.com"});
for (const service of ["Web design","Free audit"]){
  calls.length=0;
  assert.equal((await post(contact,{...lead,service})).status,200);
  assert.equal(calls.length,2);
  assert.equal(calls[0].auth,"Bearer dummy-resend");
  assert.equal(calls[0].body.to[0],"desk@example.com");
  assert.equal(calls[0].body.reply_to,lead.email);
  assert.ok(calls[0].body.from.includes("sender@example.com"));
  assert.equal(calls[1].body.to[0],lead.email);
  assert.equal(calls[1].body.reply_to,"desk@example.com");
  assert.ok(calls[1].body.html.includes(service==="Free audit"?"two business days":"one business day"));
}
for(const publish of [false,true]){
  calls.length=0;
  assert.equal((await post(contact,{...lead,kind:"feedback",company:"Example",project:"QA",publish})).status,200);
  assert.equal(calls.length,1);
  assert.equal(calls[0].body.to[0],"desk@example.com");
  assert.ok(calls[0].body.subject.includes(publish?"approval pending":"Private"));
}
mode="fail";
calls.length=0;
assert.equal((await post(contact,lead)).status,502);
assert.equal(calls.length,1);
mode="receipt";
assert.equal((await post(contact,lead)).status,200);
console.log("PASS Resend contact, audit, reply addresses, private feedback, permission pending, failed admin and failed receipt");
