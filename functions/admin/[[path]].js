const headers = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "same-origin",
  "x-frame-options": "DENY",
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
};
const esc = (v = "") => String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const redirect = (url, cookie) => new Response(null, {status:303, headers:{...headers, location:url, ...(cookie ? {"set-cookie":cookie}:{})}});
const page = (title, body, status=200) => new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · OneBite Admin</title><style>
:root{color-scheme:light;--ink:#20251b;--cream:#f6f1e7;--paper:#fffdf8;--lime:#d6ef83;--tomato:#ee5b38}*{box-sizing:border-box}body{margin:0;background:var(--cream);color:var(--ink);font:16px/1.55 system-ui,sans-serif}.wrap{max-width:820px;margin:36px auto;padding:24px}.top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;border-bottom:1px solid #dcd8cb;padding-bottom:20px}.brand{font-weight:900;letter-spacing:.12em}.brand small{display:block;font-size:11px;color:#727669;letter-spacing:.08em}.panel{background:var(--paper);border:1px solid #dcd8cb;border-radius:14px;padding:clamp(18px,4vw,30px);margin-top:22px;box-shadow:0 12px 40px #20251b0a}h1{font-size:clamp(28px,5vw,42px);line-height:1.1;letter-spacing:-.04em;margin:8px 0}p{color:#65695e}.field{display:block;margin:17px 0;font-weight:700;font-size:14px}.field input{display:block;width:100%;margin-top:7px;padding:12px;border:1px solid #c8c7bb;border-radius:8px;background:#fff;font:inherit}.btn{display:inline-block;border:0;border-radius:8px;background:var(--ink);color:white;padding:12px 17px;font:700 14px system-ui;text-decoration:none;cursor:pointer}.btn.primary{background:var(--tomato)}.muted{font-size:13px;color:#777}.flash{padding:12px 14px;border-radius:8px;background:#edf5d9;color:#283a18}.error{background:#ffe9e1;color:#762c19}.slide{padding:13px 0;border-bottom:1px solid #e4e0d5}.slide:last-child{border:0}.slide label{font-weight:800;font-size:14px}.actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:22px}.preview{width:100%;height:95px;object-fit:cover;border-radius:8px;margin-top:8px;background:#eee}.top a{color:var(--ink)}code{overflow-wrap:anywhere}
</style><body><div class="wrap"><header class="top"><div class="brand">ONE BITE<small>HUMNABAD · SITE ADMIN</small></div><a href="/">View website ↗</a></header><main>${body}</main></div></body></html>`, {status,headers});
const hash = async text => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map(b=>b.toString(16).padStart(2,"0")).join("");
const token = () => {const b=crypto.getRandomValues(new Uint8Array(32));return [...b].map(x=>x.toString(16).padStart(2,"0")).join("")};
async function form(req){return Object.fromEntries(await req.formData())}
async function validSession(req, env){const m=/__Host-onebite_admin=([a-f0-9]{64})/.exec(req.headers.get("cookie")||"");if(!m)return null;const h=await hash(m[1]);const row=await env.DB.prepare("SELECT token_hash,csrf,expires FROM sessions WHERE token_hash=? AND expires>?").bind(h,Date.now()).first();return row||null}
function login(error=""){return page("Staff sign in",`<section class="panel"><p class="muted">PRIVATE AREA</p><h1>Sign in</h1><p>Use the admin password configured for this site.</p>${error?`<p class="flash error">${esc(error)}</p>`:""}<form method="post" action="/admin/login"><label class="field">Admin password<input type="password" name="password" required autocomplete="current-password" autofocus></label><button class="btn primary">Sign in</button></form></section>`)}
function editor(slides,csrf,message=""){return page("Homepage banner",`<div class="panel"><p class="muted">HOMEPAGE · HERO CAROUSEL</p><h1>Banner images</h1><p>Add up to 10 image URLs. Leave a field empty to skip it. One image stays static; multiple images rotate automatically. Use direct HTTPS image links.</p>${message?`<p class="flash">${esc(message)}</p>`:""}<form method="post" action="/admin/save"><input type="hidden" name="csrf" value="${esc(csrf)}">${Array.from({length:10},(_,i)=>`<div class="slide"><label for="slide${i+1}">Slide ${i+1}</label><input class="field" id="slide${i+1}" name="hero_slide_${i+1}" type="url" maxlength="1000" placeholder="https://example.com/image.jpg" value="${esc(slides[i]||"")}">${slides[i]?`<img class="preview" src="${esc(slides[i])}" alt="Slide ${i+1} preview" loading="lazy" onerror="this.hidden=true">`:""}</div>`).join("")}<div class="actions"><button class="btn primary">Save banner</button><a class="btn" href="/">View website</a></div></form><p class="muted">Images are saved to the site's D1 database. Do not use links to private files or images you do not have permission to publish.</p><form method="post" action="/admin/logout"><input type="hidden" name="csrf" value="${esc(csrf)}"><button class="btn">Sign out</button></form></div>`)}
async function getSlides(env){const rows=await env.DB.prepare("SELECT key,value FROM settings WHERE key LIKE 'hero_slide_%'").all();const map=Object.fromEntries((rows.results||[]).map(r=>[r.key,r.value]));return Array.from({length:10},(_,i)=>map["hero_slide_"+(i+1)]||"")}
export async function onRequest({request,env}) {
  const url=new URL(request.url), path=url.pathname;
  if(!env.DB) return page("Admin setup required",'<section class="panel"><h1>Admin needs one setup step</h1><p>The Pages Function is deployed, but its D1 database binding is missing. In Cloudflare Pages → Settings → Functions, bind the D1 database as <code>DB</code>, then apply the migration in <code>migrations/006_pages_admin.sql</code>.</p></section>',503);
  if(path==="/admin/login" && request.method==="POST"){
    if(!env.ADMIN_PASSWORD || String(env.ADMIN_PASSWORD).length<12)return page("Admin setup required",'<section class="panel"><h1>Admin password not configured</h1><p>Set a secret named <code>ADMIN_PASSWORD</code> (at least 12 characters) in Cloudflare Pages settings.</p></section>',503);
    const f=await form(request);if(String(f.password||"")!==env.ADMIN_PASSWORD)return login("Incorrect password.");
    const raw=token(),csrf=token(),expires=Date.now()+8*60*60*1000;
    await env.DB.prepare("INSERT INTO sessions(token_hash,csrf,expires) VALUES(?,?,?)").bind(await hash(raw),csrf,expires).run();
    return redirect("/admin",`__Host-onebite_admin=${raw}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`);
  }
  if(path==="/admin/logout" && request.method==="POST"){
    const s=await validSession(request,env);if(!s)return redirect("/admin");
    const f=await form(request);if(f.csrf!==s.csrf)return page("Request rejected","<section class=panel><h1>Request rejected</h1><p>Reload and try again.</p></section>",403);
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(s.token_hash).run();
    return redirect("/admin", "__Host-onebite_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0");
  }
  const s=await validSession(request,env);
  if(!s)return path==="/admin"||path==="/admin/"?login():redirect("/admin");
  if(request.method==="POST" && path==="/admin/save"){
    const f=await form(request);if(f.csrf!==s.csrf)return page("Request rejected","<section class=panel><h1>Request rejected</h1><p>Reload and try again.</p></section>",403);
    const slides=[];
    for(let i=1;i<=10;i++){const value=String(f["hero_slide_"+i]||"").trim();if(value && (!value.startsWith("https://") || value.length>1000))return editor(await getSlides(env),s.csrf,"Every image must be a direct HTTPS URL (max 1000 characters).");slides.push(value)}
    for(let i=1;i<=10;i++)await env.DB.prepare("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind("hero_slide_"+i,slides[i-1]).run();
    return editor(slides,s.csrf,"Saved. The homepage will use these images.");
  }
  if(path!=="/admin" && path!=="/admin/")return new Response("Not found",{status:404});
  return editor(await getSlides(env),s.csrf);
}
