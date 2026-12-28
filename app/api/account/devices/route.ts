import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  accountLimits,
  authenticatedAccount,
  requestIsSameOrigin,
  updateAccount,
  type AccountDevice,
} from "@/lib/accounts/store";

export const dynamic = "force-dynamic";

const platforms = new Set(["google-tv", "android-tv", "android", "webos", "other"]);

function parseBody(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? value as Record<string, unknown> : null;
}

function safeText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function GET(request: Request) {
  const account = await authenticatedAccount(request);
  if (!account) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ devices: account.devices }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!requestIsSameOrigin(request)) return NextResponse.json({ error: "Origin rejected." }, { status: 403 });
  const account = await authenticatedAccount(request);
  if (!account) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown> | null = null;
  try {
    const raw = await request.text();
    if (raw.length > 4096) throw new Error("Too large");
    body = parseBody(JSON.parse(raw));
  } catch {
    return NextResponse.json({ error: "بيانات الجهاز غير صالحة." }, { status: 400 });
  }
  if (!body) return NextResponse.json({ error: "بيانات الجهاز غير صالحة." }, { status: 400 });

  const deviceKey = safeText(body.deviceKey, 64).toUpperCase().replace(/[^A-Z0-9]/g, "");
  const name = safeText(body.name, 60);
  const platform = safeText(body.platform, 24);
  const model = safeText(body.model, 80);
  const macAddress = safeText(body.macAddress, 17).toUpperCase();
  const note = safeText(body.note, 200);

  if (deviceKey.length < 6 || deviceKey.length > 64) {
    return NextResponse.json({ error: "أدخل مفتاح الجهاز الصحيح الظاهر داخل التطبيق." }, { status: 400 });
  }
  if (name.length < 2 || !platforms.has(platform)) {
    return NextResponse.json({ error: "أدخل اسم الجهاز ونوعه." }, { status: 400 });
  }
  if (macAddress && !/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(macAddress)) {
    return NextResponse.json({ error: "عنوان MAC غير صالح. مثال: AA:BB:CC:DD:EE:FF" }, { status: 400 });
  }

  const device: AccountDevice = {
    id: randomUUID(),
    deviceKey,
    name,
    platform: platform as AccountDevice["platform"],
    model,
    macAddress,
    note,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  try {
    const updated = await updateAccount(account.id, (current) => {
      if (current.devices.length >= accountLimits.devices) throw new Error("DEVICE_LIMIT");
      if (current.devices.some((item) => item.deviceKey === deviceKey)) throw new Error("DEVICE_EXISTS");
      return { ...current, devices: [...current.devices, device] };
    });
    return NextResponse.json({ ok: true, devices: updated.devices }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (code === "DEVICE_LIMIT") return NextResponse.json({ error: "وصلت إلى الحد الأقصى وهو 20 جهازاً." }, { status: 409 });
    if (code === "DEVICE_EXISTS") return NextResponse.json({ error: "هذا الجهاز مضاف إلى حسابك بالفعل." }, { status: 409 });
    console.error("Device creation failed:", code);
    return NextResponse.json({ error: "تعذّر حفظ الجهاز. حدّث الصفحة وحاول مجدداً." }, { status: 409 });
  }
}
