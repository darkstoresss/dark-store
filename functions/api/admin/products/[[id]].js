import {json,read,guard} from '../../../_lib/auth.js';

export async function onRequestGet({request,env}) {
  const denied = await guard(request,env);
  if (denied) return denied;
  const {results=[]} = await env.DB.prepare('SELECT * FROM products ORDER BY id DESC LIMIT 500').all();
  return json(results);
}

export async function onRequestPost({request,env}) {
  const denied = await guard(request,env);
  if (denied) return denied;
  const d = await read(request);
  if (!d.name || !String(d.name).trim()) return json({error:'اسم المنتج مطلوب'},400);
  const price = d.price_usd === '' || d.price_usd == null ? null : Number(d.price_usd);
  const stock = Math.max(0,Math.floor(Number(d.stock)||0));
  if (price !== null && (!Number.isFinite(price) || price < 0)) return json({error:'السعر غير صحيح'},400);
  await env.DB.prepare('INSERT INTO products(name,category,description,price_usd,stock,image_url,active) VALUES(?,?,?,?,?,?,1)')
    .bind(String(d.name).trim().slice(0,160),String(d.category||'').slice(0,80),String(d.description||'').slice(0,1000),price,stock,String(d.image_url||'').slice(0,1000)).run();
  return json({ok:true},201);
}

export async function onRequestPut({request,env,params}) {
  const denied = await guard(request,env);
  if (denied) return denied;
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return json({error:'رقم المنتج غير صحيح'},400);
  const d = await read(request);
  if (!d.name || !String(d.name).trim()) return json({error:'اسم المنتج مطلوب'},400);
  const price = d.price_usd === '' || d.price_usd == null ? null : Number(d.price_usd);
  const stock = Math.max(0,Math.floor(Number(d.stock)||0));
  if (price !== null && (!Number.isFinite(price) || price < 0)) return json({error:'السعر غير صحيح'},400);
  const result = await env.DB.prepare('UPDATE products SET name=?,category=?,description=?,price_usd=?,stock=?,image_url=? WHERE id=?')
    .bind(String(d.name).trim().slice(0,160),String(d.category||'').slice(0,80),String(d.description||'').slice(0,1000),price,stock,String(d.image_url||'').slice(0,1000),id).run();
  return json({ok:true,changes:result.meta?.changes||0});
}

export async function onRequestDelete({request,env,params}) {
  const denied = await guard(request,env);
  if (denied) return denied;
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return json({error:'رقم المنتج غير صحيح'},400);
  const result = await env.DB.prepare('UPDATE products SET active=0 WHERE id=?').bind(id).run();
  return json({ok:true,changes:result.meta?.changes||0});
}
