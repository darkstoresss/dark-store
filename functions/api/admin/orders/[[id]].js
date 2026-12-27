import {json,read,guard} from '../../../_lib/auth.js';

export async function onRequestGet({request,env}) {
  const denied = await guard(request,env);
  if (denied) return denied;
  const {results=[]} = await env.DB.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 200').all();
  return json(results);
}

export async function onRequestPatch({request,env,params}) {
  const denied = await guard(request,env);
  if (denied) return denied;
  const id = Number(params.id);
  const d = await read(request);
  const allowed = ['جديد','قيد التجهيز','تم الشحن','مكتمل','ملغي'];
  if (!Number.isInteger(id) || id < 1 || !allowed.includes(d.status)) return json({error:'بيانات غير صحيحة'},400);
  await env.DB.prepare('UPDATE orders SET status=? WHERE id=?').bind(d.status,id).run();
  return json({ok:true});
}
