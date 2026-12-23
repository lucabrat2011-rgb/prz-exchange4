// API pentru agendă: GET public (citire), PUT protejat cu ADMIN_PASSWORD (salvare).
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

// >>> SCRIE AICI PAROLA TA DE ADMIN (între ghilimele). Până nu o schimbi, salvarea e blocată. <<<
const PAROLA_ADMIN = "Lucabratan2011";

export const config = { path: "/api/data" };

const H = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: H });

function safeEqual(a, b) {
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

function validate(d) {
  if (!d || typeof d !== "object") return "Format invalid";
  if (!d.student || typeof d.student !== "object") return "Lipsesc datele elevului";
  for (const k of ["subjects", "absences", "tasks", "replaced", "messages", "teachers"]) {
    if (!Array.isArray(d[k])) return `Câmpul „${k}” trebuie să fie listă`;
  }
  return null;
}

// Adaugă o singură dată „Informatica” în datele deja salvate. Marcajul din settings se păstrează
// la salvarea din admin, deci disciplina nu reapare dacă este ștearsă ulterior.
export function addInformatica(d) {
  if (!Array.isArray(d.subjects) || d.settings?.informaticaAdded) return d;
  d.settings = { ...d.settings, informaticaAdded: true };
  if (!d.subjects.some((s) => /^informatic[aă]$/i.test(String(s.name).trim()))) {
    const i = d.subjects.findIndex((s) => s.name === "Geografie");
    d.subjects.splice(i < 0 ? d.subjects.length : i + 1, 0, { name: "Informatica", grades: [] });
  }
  return d;
}

export default async (req) => {
  const store = getStore("agenda");

  if (req.method === "GET") {
    const data = await store.get("data", { type: "json" });
    return data ? json(addInformatica(data)) : json({ error: "Nu există date salvate" }, 404);
  }

  if (req.method === "PUT") {
    const expected = process.env.ADMIN_PASSWORD || PAROLA_ADMIN;
    if (!expected || expected === "SCHIMBA-PAROLA") return json({ error: "Setează parola în netlify/functions/data.mjs (PAROLA_ADMIN)." }, 500);

    if (!safeEqual(req.headers.get("x-admin-password") || "", expected)) {
      await new Promise((r) => setTimeout(r, 700)); // încetinește ghicirea parolei
      return json({ error: "Parolă greșită" }, 401);
    }
    if (new URL(req.url).searchParams.get("check")) return json({ ok: true });

    const raw = await req.text();
    if (raw.length > 2_000_000) return json({ error: "Date prea mari" }, 413);
    let body;
    try { body = JSON.parse(raw); } catch { return json({ error: "JSON invalid" }, 400); }
    const err = validate(body);
    if (err) return json({ error: err }, 400);

    body.updatedAt = new Date().toISOString();
    await store.setJSON("data", body);
    return json({ ok: true, updatedAt: body.updatedAt });
  }

  return json({ error: "Metodă nepermisă" }, 405);
};
