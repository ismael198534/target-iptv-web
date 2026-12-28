import { NextResponse } from "next/server";
import {
  authenticatedAccount,
  requestIsSameOrigin,
  updateAccount,
  type AccountDevice,
} from "@/lib/accounts/store";

export const dynamic = "force-dynamic";
const platforms = new Set(["google-tv", "android-tv", "android", "webos", "other"]);

type Context = { params: Promise<{ deviceId: string }> };

function bodyText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function parseBody(request: Request): Promise<Record<string, unknown> | null> {
  const raw = await request.text();
  if (raw.length > 4096) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return value && typeof value === "object" ? value as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

export async function PATCH(request: Request, context: Context) {
  if (!requestIsSameOrigin(request)) return NextResponse.json({ error: "Origin rejected." }, { status: 403 });
  const account = await authenticatedAccount(request);
  if (!account) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { deviceId } = await context.params;
  const body = await parseBody(request);
  if (!body) return NextResponse.json({ error: "بيانات الجهاز غير صالحة." }, { status: 400 });

  const deviceKey = bodyText(body.deviceKey, 64).toUpperCase().replace(/[^A-Z0-9]/g, "");
  const name = bodyText(body.name, 60);
  const platform = bodyText(body.platform, 24);
  const model = bodyText(body.model, 80);
  const macAddress = bodyText(body.macAddress, 17).toUpperCase();
  const note = bodyText(body.note, 200);

  if (deviceKey.length < 6 || deviceKey.length > 64 || name.length < 2 || !platforms.has(platform)) {
    return NextResponse.json({ error: "تحقق من مفتاح الجهاز والاسم والنوع." }, { status: 400 });
  }
  if (macAddress && !/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(macAddress)) {
    return NextResponse.json({ error: "عنوان MAC غير صالح." }, { status: 400 });
  }

  try {
    const updated = await updateAccount(account.id, (current) => {
      const currentDevice = current.devices.find((item) => item.id === deviceId);
      if (!currentDevice) throw new Error("DEVICE_NOT_FOUND");
      if (current.devices.some((item) => item.id !== deviceId && item.deviceKey === deviceKey)) {
        throw new Error("DEVICE_EXISTS");
      }
      const nextDevice: AccountDevice = {
        ...currentDevice,
        deviceKey,
        name,
        platform: platform as AccountDevice["platform"],
        model,
        macAddress,
        note,
        updatedAt: new Date().toISOString(),
      };
      return { ...current, devices: current.devices.map((item) => item.id === deviceId ? nextDevice : item) };
    });
    return NextResponse.json({ ok: true, devices: updated.devices }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (code === "DEVICE_NOT_FOUND") return NextResponse.json({ error: "الجهاز غير موجود." }, { status: 404 });
    if (code === "DEVICE_EXISTS") return NextResponse.json({ error: "مفتاح الجهاز مستخدم في حسابك بالفعل." }, { status: 409 });
    console.error("Device update failed:", code);
    return NextResponse.json({ error: "حدث تعارض أثناء حفظ الجهاز. حدّث الصفحة وحاول مجدداً." }, { status: 409 });
  }
}

export async function DELETE(request: Request, context: Context) {
  if (!requestIsSameOrigin(request)) return NextResponse.json({ error: "Origin rejected." }, { status: 403 });
  const account = await authenticatedAccount(request);
  if (!account) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { deviceId } = await context.params;

  try {
    const updated = await updateAccount(account.id, (current) => ({
      ...current,
      devices: current.devices.filter((item) => item.id !== deviceId),
    }));
    return NextResponse.json({ ok: true, devices: updated.devices }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Device deletion failed:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "تعذّر حذف الجهاز. حاول مرة أخرى." }, { status: 409 });
  }
}
