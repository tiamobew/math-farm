import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "jsr:@supabase/supabase-js@2/cors";

function reply(status: number, error?: string) {
  return Response.json(error ? { error } : { ok: true }, { status, headers: corsHeaders });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (request.method !== "POST") return reply(405, "Method not allowed");
  const token = /^Bearer (\S+)$/i.exec(request.headers.get("Authorization") || "")?.[1];
  if (!token) return reply(401, "กรุณาเข้าสู่ระบบผู้ดูแล");
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    const key = keys.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const url = Deno.env.get("SUPABASE_URL");
    if (!key || !url) return reply(500, "บริการตั้งรหัสผ่านไม่พร้อม");
    const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const {data: identity,error: invalidToken} = await admin.auth.getUser(token);
    if (invalidToken || !identity.user) return reply(401, "กรุณาเข้าสู่ระบบผู้ดูแลใหม่");
    const {data: caller,error: callerError} = await admin.from("profiles")
      .select("role").eq("id",identity.user.id).maybeSingle();
    if (callerError) return reply(500, "ตรวจสิทธิ์ไม่สำเร็จ");
    if (caller?.role !== "admin") return reply(403, "บัญชีนี้ไม่มีสิทธิ์ตั้งรหัสผ่าน");
    const body = await request.json().catch(() => null);
    const username = typeof body?.username === "string" ? body.username.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    if (!username || username.length > 50 || password.length < 8 || new TextEncoder().encode(password).length > 72)
      return reply(400, "ชื่อผู้ใช้หรือรหัสผ่านใหม่ไม่ถูกต้อง");
    const {data: student,error: lookupError} = await admin.from("profiles")
      .select("id").eq("username",username).eq("role","student").maybeSingle();
    if (lookupError) return reply(500, "ค้นหาบัญชีไม่สำเร็จ");
    if (!student) return reply(404, "ไม่พบบัญชีผู้เล่น");
    const {error} = await admin.auth.admin.updateUserById(student.id,{ password });
    return error ? reply(400,"ตั้งรหัสผ่านใหม่ไม่สำเร็จ") : reply(200);
  } catch {
    return reply(500, "ตั้งรหัสผ่านใหม่ไม่สำเร็จ");
  }
});
