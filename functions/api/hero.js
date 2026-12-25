export async function onRequest({env}) {
  if(!env.DB)return Response.json({slides:[]},{headers:{"cache-control":"no-store"}});
  const rows=await env.DB.prepare("SELECT key,value FROM settings WHERE key LIKE 'hero_slide_%'").all();
  const map=Object.fromEntries((rows.results||[]).map(r=>[r.key,r.value]));
  const slides=Array.from({length:10},(_,i)=>map["hero_slide_"+(i+1)]||"").filter(v=>typeof v==="string" && v.startsWith("https://"));
  return Response.json({slides},{headers:{"cache-control":"public, max-age=30","x-content-type-options":"nosniff"}});
}