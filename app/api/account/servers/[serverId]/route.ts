import { NextResponse } from "next/server";
import {
  authenticatedAccount,
  decryptSecret,
  encryptSecret,
  requestIsSameOrigin,
  updateAccount,
  type StoredServer,
} from "@/lib/accounts/store";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ serverId: string }> };

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function parseUrl(value: string): string | null {
  if (!value || value.length > 2048) return null;
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.hash) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function publicServer(server: StoredServer) {
  return {
    id: server.id,
    name: server.name,
    type: server.type,
    serverUrl: decryptSecret(server.serverUrlEncrypted),
    playlistUrl: decryptSecret(server.playlistUrlEncrypted),
    epgUrl: decryptSecret(server.epgUrlEncrypted),
    username: decryptSecret(server.usernameEncrypted),
    createdAt: server.createdAt,
    updatedAt: server.updatedAt,
  };
}

async function parseBody(request: Request) {
  const raw = await request.text();
  if (raw.length > 8192) return null;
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
  const { serverId } = await context.params;
  const body = await parseBody(request);
  if (!body) return NextResponse.json({ error: "بيانات السيرفر غير صالحة." }, { status: 400 });

  const name = text(body.name, 60);
  const typeValue = text(body.type, 12);
  if (name.length < 2 || !["xtream", "m3u"].includes(typeValue)) {
    return NextResponse.json({ error: "أدخل اسم السيرفر واختر نوع الاتصال." }, { status: 400 });
  }
  const type = typeValue as StoredServer["type"];
  const rawServerUrl = text(body.serverUrl, 2048);
  const rawPlaylistUrl = text(body.playlistUrl, 2048);
  const rawEpgUrl = text(body.epgUrl, 2048);
  const username = text(body.username, 160);
  const password = typeof body.password === "string" ? body.password : "";
  if (type === "xtream" && (!parseUrl(rawServerUrl) || !username)) {
    return NextResponse.json({ error: "أدخل رابط السيرفر واسم المستخدم." }, { status: 400 });
  }
  if (type === "m3u" && !parseUrl(rawPlaylistUrl)) {
    return NextResponse.json({ error: "أدخل رابط M3U صالحاً." }, { status: 400 });
  }
  if (rawEpgUrl && !parseUrl(rawEpgUrl)) {
    return NextResponse.json({ error: "رابط EPG غير صالح." }, { status: 400 });
  }
  if (password.length > 256) return NextResponse.json({ error: "كلمة المرور طويلة جداً." }, { status: 400 });

  try {
    const updated = await updateAccount(account.id, (current) => {
      const existing = current.servers.find((item) => item.id === serverId);
      if (!existing) throw new Error("SERVER_NOT_FOUND");

      const nextServer: StoredServer = {
        ...existing,
        name,
        type,
        serverUrlEncrypted: encryptSecret(type === "xtream" ? parseUrl(rawServerUrl)! : ""),
        playlistUrlEncrypted: encryptSecret(type === "m3u" ? parseUrl(rawPlaylistUrl)! : ""),
        epgUrlEncrypted: encryptSecret(rawEpgUrl ? parseUrl(rawEpgUrl)! : ""),
        usernameEncrypted: encryptSecret(type === "xtream" ? username : ""),
        passwordEncrypted: type === "xtream"
          ? (password ? encryptSecret(password) : existing.passwordEncrypted)
          : "",
        updatedAt: new Date().toISOString(),
      };
      return { ...current, servers: current.servers.map((item) => item.id === serverId ? nextServer : item) };
    });

    return NextResponse.json({ ok: true, servers: updated.servers.map(publicServer) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (code === "SERVER_NOT_FOUND") return NextResponse.json({ error: "السيرفر غير موجود." }, { status: 404 });
    console.error("Playlist update failed:", code);
    return NextResponse.json({ error: "تعذّر تعديل السيرفر. حدّث الصفحة وحاول مجدداً." }, { status: 409 });
  }
}

export async function DELETE(request: Request, context: Context) {
  if (!requestIsSameOrigin(request)) return NextResponse.json({ error: "Origin rejected." }, { status: 403 });
  const account = await authenticatedAccount(request);
  if (!account) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { serverId } = await context.params;

  try {
    const updated = await updateAccount(account.id, (current) => ({
      ...current,
      servers: current.servers.filter((item) => item.id !== serverId),
    }));
    return NextResponse.json({ ok: true, servers: updated.servers.map(publicServer) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Playlist deletion failed:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "تعذّر حذف السيرفر. حاول مرة أخرى." }, { status: 409 });
  }
}
