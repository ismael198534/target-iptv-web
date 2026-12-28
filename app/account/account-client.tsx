"use client";
import "./account.css";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";

type Platform = "google-tv" | "android-tv" | "android" | "webos" | "other";
type Device = {
  id: string;
  deviceKey: string;
  name: string;
  platform: Platform;
  model: string;
  macAddress: string;
  note: string;
  createdAt: string;
  updatedAt: string;
};
type Server = {
  id: string;
  name: string;
  type: "xtream" | "m3u";
  serverUrl: string;
  playlistUrl: string;
  epgUrl: string;
  username: string;
  password?: string;
  createdAt: string;
  updatedAt: string;
};
type Account = {
  id: string;
  email: string;
  displayName: string;
  devices: Device[];
  createdAt: string;
};
type Tab = "devices" | "servers";

const emptyDevice = {
  deviceKey: "",
  name: "",
  platform: "google-tv" as Platform,
  model: "",
  macAddress: "",
  note: "",
};

const emptyServer = {
  name: "",
  type: "xtream" as "xtream" | "m3u",
  serverUrl: "",
  playlistUrl: "",
  epgUrl: "",
  username: "",
  password: "",
};

const platformLabels: Record<Platform, string> = {
  "google-tv": "Google TV",
  "android-tv": "Android TV",
  android: "Android",
  webos: "LG webOS",
  other: "أخرى",
};

async function api<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch(path, {
    method,
    credentials: "same-origin",
    cache: "no-store",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    throw new Error("SESSION_EXPIRED");
  }
  if (!response.ok) {
    throw new Error(data.error || "تعذّر تنفيذ الطلب.");
  }
  return data as T;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("de-AT", {
    dateStyle: "medium",
    timeZone: "Europe/Vienna",
  }).format(new Date(value));
}

export default function AccountClient() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [servers, setServers] = useState<Server[]>([]);
  const [tab, setTab] = useState<Tab>("devices");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [deviceDraft, setDeviceDraft] = useState(emptyDevice);
  const [serverDraft, setServerDraft] = useState(emptyServer);
  const [editingDeviceId, setEditingDeviceId] = useState<string | null>(null);
  const [editingServerId, setEditingServerId] = useState<string | null>(null);
  const [showDeviceForm, setShowDeviceForm] = useState(false);
  const [showServerForm, setShowServerForm] = useState(false);

  const showRequestError = useCallback((reason: unknown, fallback: string) => {
    const message = reason instanceof Error ? reason.message : "";
    if (message === "SESSION_EXPIRED") {
      router.replace("/login");
      return;
    }
    setError(message || fallback);
  }, [router]);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const me = await api<{ account: Account }>("/api/account/me");
      const [deviceData, serverData] = await Promise.all([
        api<{ devices: Device[] }>("/api/account/devices"),
        api<{ servers: Server[] }>("/api/account/servers"),
      ]);
      setAccount(me.account);
      setDevices(deviceData.devices);
      setServers(serverData.servers);
    } catch (reason) {
      showRequestError(reason, "تعذّر تحميل الحساب.");
    } finally {
      setLoading(false);
    }
  }, [showRequestError]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void refresh(); }, 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  function beginAddDevice() {
    setDeviceDraft(emptyDevice);
    setEditingDeviceId(null);
    setShowDeviceForm(true);
    setError("");
    setMessage("");
  }

  function beginEditDevice(device: Device) {
    setDeviceDraft({
      deviceKey: device.deviceKey,
      name: device.name,
      platform: device.platform,
      model: device.model,
      macAddress: device.macAddress,
      note: device.note,
    });
    setEditingDeviceId(device.id);
    setShowDeviceForm(true);
    setError("");
    setMessage("");
  }

  function beginAddServer() {
    setServerDraft(emptyServer);
    setEditingServerId(null);
    setShowServerForm(true);
    setError("");
    setMessage("");
  }

  function beginEditServer(server: Server) {
    setServerDraft({
      name: server.name,
      type: server.type,
      serverUrl: server.serverUrl,
      playlistUrl: server.playlistUrl,
      epgUrl: server.epgUrl,
      username: server.username,
      password: "",
    });
    setEditingServerId(server.id);
    setShowServerForm(true);
    setError("");
    setMessage("");
  }

  async function saveDevice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const path = editingDeviceId
        ? `/api/account/devices/${editingDeviceId}`
        : "/api/account/devices";
      const result = await api<{ devices: Device[] }>(
        path,
        editingDeviceId ? "PATCH" : "POST",
        deviceDraft,
      );
      setDevices(result.devices);
      setShowDeviceForm(false);
      setEditingDeviceId(null);
      setDeviceDraft(emptyDevice);
      setMessage(editingDeviceId ? "تم تحديث بيانات الجهاز." : "تمت إضافة الجهاز إلى حسابك.");
    } catch (reason) {
      showRequestError(reason, "تعذّر حفظ الجهاز.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteDevice(device: Device) {
    if (!window.confirm(`هل تريد حذف الجهاز ${device.name} من حسابك؟`)) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await api<{ devices: Device[] }>(
        `/api/account/devices/${device.id}`,
        "DELETE",
      );
      setDevices(result.devices);
      setMessage("تم حذف الجهاز من حسابك.");
    } catch (reason) {
      showRequestError(reason, "تعذّر حذف الجهاز.");
    } finally {
      setBusy(false);
    }
  }

  async function saveServer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const path = editingServerId
        ? `/api/account/servers/${editingServerId}`
        : "/api/account/servers";
      const result = await api<{ servers: Server[] }>(
        path,
        editingServerId ? "PATCH" : "POST",
        serverDraft,
      );
      setServers(result.servers);
      setShowServerForm(false);
      setEditingServerId(null);
      setServerDraft(emptyServer);
      setMessage(editingServerId ? "تم تحديث بيانات السيرفر." : "تمت إضافة السيرفر وقائمة التشغيل.");
    } catch (reason) {
      showRequestError(reason, "تعذّر حفظ السيرفر.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteServer(server: Server) {
    if (!window.confirm(`هل تريد حذف السيرفر «${server.name}» من حسابك؟`)) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await api<{ servers: Server[] }>(
        `/api/account/servers/${server.id}`,
        "DELETE",
      );
      setServers(result.servers);
      setMessage("تم حذف السيرفر وقائمة التشغيل.");
    } catch (reason) {
      showRequestError(reason, "تعذّر حذف السيرفر.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    try {
      await api("/api/account/logout", "POST", {});
      router.push("/");
    } catch (reason) {
      showRequestError(reason, "تعذّر تسجيل الخروج.");
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="account-loading">
        <span className="account-loading-mark" />
        <p>جارٍ تحميل حسابك…</p>
      </main>
    );
  }

  if (!account) {
    return (
      <main className="account-loading">
        <h1>تعذّر فتح الحساب</h1>
        <p>{error || "تأكد من تسجيل الدخول."}</p>
        <Link className="account-primary-button" href="/login">تسجيل الدخول</Link>
      </main>
    );
  }

  return (
    <main className="account-page">
      <header className="account-topbar">
        <Link href="/" className="account-brand">
          <span className="account-brand-mark">T</span>
          <span><strong>TARGET IPTV</strong><small>PLAYER ACCOUNT</small></span>
        </Link>
        <nav className="account-topbar-actions" aria-label="روابط الحساب">
          <Link href="/">الموقع الرئيسي</Link>
          <button type="button" className="account-logout" onClick={logout} disabled={busy}>تسجيل الخروج</button>
        </nav>
      </header>

      <div className="account-container">
        <section className="account-welcome">
          <div>
            <span className="account-eyebrow"><i /> USER CONTROL CENTER</span>
            <h1>حسابك، أجهزتك، وسيرفراتك.</h1>
            <p>أدر مفاتيح أجهزتك ومصادر IPTV في مكان واحد، مع إمكانية إضافة أكثر من سيرفر وتعديل بياناته أو حذفه.</p>
          </div>
          <div className="account-user-card">
            <span className="account-avatar">{account.displayName.slice(0, 1).toUpperCase()}</span>
            <div><strong>{account.displayName}</strong><small dir="ltr">{account.email}</small><small>عضو منذ {formatDate(account.createdAt)}</small></div>
          </div>
        </section>

        <section className="account-stats">
          <div><small>الأجهزة المسجلة</small><strong>{devices.length}<em> / 20</em></strong></div>
          <div><small>السيرفرات وقوائم التشغيل</small><strong>{servers.length}<em> / 20</em></strong></div>
          <div><small>نوع الحساب</small><strong className="account-stat-active">شخصي</strong></div>
        </section>

        {(error || message) && (
          <div className={error ? "account-alert account-alert--error" : "account-alert account-alert--success"} role="status">
            {error || message}
          </div>
        )}

        <div className="account-workspace">
          <aside className="account-side">
            <div className="account-side-label">إدارة الحساب</div>
            <button type="button" className={tab === "devices" ? "account-side-link active" : "account-side-link"} onClick={() => { setTab("devices"); setShowServerForm(false); setError(""); setMessage(""); }}>
              <span className="account-side-icon">▣</span><span>أجهزتي</span><b>{devices.length}</b>
            </button>
            <button type="button" className={tab === "servers" ? "account-side-link active" : "account-side-link"} onClick={() => { setTab("servers"); setShowDeviceForm(false); setError(""); setMessage(""); }}>
              <span className="account-side-icon">▤</span><span>السيرفرات والقوائم</span><b>{servers.length}</b>
            </button>
            <div className="account-side-help">
              <span>معلومة مهمة</span>
              <p>تفعيل التطبيق منفصل عن اشتراك IPTV. هذا الحساب يحفظ بيانات الأجهزة ومصادر التشغيل التي تضيفها بنفسك.</p>
              <Link href="/contact">تحتاج إلى مساعدة؟</Link>
            </div>
          </aside>

          <section className="account-content">
            {tab === "devices" ? (
              <>
                <div className="account-section-heading">
                  <div><span className="account-eyebrow">MY DEVICES</span><h2>أجهزتي</h2><p>أضف جهازك باستخدام مفتاح الجهاز الظاهر في تطبيق Target IPTV.</p></div>
                  <button type="button" className="account-primary-button" onClick={beginAddDevice} disabled={busy || devices.length >= 20}>＋ إضافة جهاز</button>
                </div>

                {showDeviceForm && (
                  <form className="account-editor" onSubmit={saveDevice}>
                    <div className="account-editor-heading"><strong>{editingDeviceId ? "تعديل الجهاز" : "إضافة جهاز جديد"}</strong><button type="button" onClick={() => setShowDeviceForm(false)} aria-label="إغلاق">×</button></div>
                    <div className="account-form-grid">
                      <label><span>اسم الجهاز *</span><input value={deviceDraft.name} onChange={(e) => setDeviceDraft({ ...deviceDraft, name: e.target.value })} placeholder="غرفة المعيشة" minLength={2} maxLength={60} required /></label>
                      <label><span>مفتاح الجهاز *</span><input className="account-ltr-input" dir="ltr" value={deviceDraft.deviceKey} onChange={(e) => setDeviceDraft({ ...deviceDraft, deviceKey: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 64) })} placeholder="B19CF4" minLength={6} maxLength={64} required /></label>
                      <label><span>نوع الجهاز *</span><select value={deviceDraft.platform} onChange={(e) => setDeviceDraft({ ...deviceDraft, platform: e.target.value as Platform })}><option value="google-tv">Google TV</option><option value="android-tv">Android TV</option><option value="android">Android</option><option value="webos">LG webOS</option><option value="other">أخرى</option></select></label>
                      <label><span>موديل الجهاز</span><input value={deviceDraft.model} onChange={(e) => setDeviceDraft({ ...deviceDraft, model: e.target.value })} maxLength={80} placeholder="Google TV Streamer" /></label>
                      <label><span>عنوان MAC <small>(اختياري)</small></span><input className="account-ltr-input" dir="ltr" value={deviceDraft.macAddress} onChange={(e) => setDeviceDraft({ ...deviceDraft, macAddress: e.target.value.toUpperCase() })} maxLength={17} placeholder="AA:BB:CC:DD:EE:FF" /></label>
                      <label><span>ملاحظة <small>(اختياري)</small></span><input value={deviceDraft.note} onChange={(e) => setDeviceDraft({ ...deviceDraft, note: e.target.value })} maxLength={200} placeholder="مثلاً: تلفاز غرفة النوم" /></label>
                    </div>
                    <p className="account-editor-note">أدخل مفتاح الجهاز كما يظهر داخل التطبيق. إضافة الجهاز إلى الحساب لا تغيّر اشتراك مزوّد IPTV.</p>
                    <div className="account-editor-actions"><button className="account-primary-button" type="submit" disabled={busy}>{busy ? "جارٍ الحفظ…" : editingDeviceId ? "حفظ التعديلات" : "إضافة الجهاز"}</button><button type="button" className="account-secondary-button" onClick={() => setShowDeviceForm(false)}>إلغاء</button></div>
                  </form>
                )}

                {devices.length === 0 && !showDeviceForm ? (
                  <div className="account-empty"><span>▣</span><h3>لم تضف أي جهاز بعد</h3><p>أضف مفتاح الجهاز من صفحة معلومات الجهاز داخل Target IPTV.</p><button className="account-primary-button" type="button" onClick={beginAddDevice}>إضافة أول جهاز</button></div>
                ) : (
                  <div className="account-card-grid">
                    {devices.map((device) => (
                      <article className="account-item-card" key={device.id}>
                        <div className="account-item-card-top"><span className="account-item-icon">▣</span><span className="account-item-tag">{platformLabels[device.platform]}</span></div>
                        <h3>{device.name}</h3>
                        <p>{device.model || "موديل غير محدد"}</p>
                        <div className="account-device-key"><small>DEVICE KEY</small><strong dir="ltr">{device.deviceKey}</strong></div>
                        {device.macAddress && <div className="account-card-detail"><small>MAC</small><span dir="ltr">{device.macAddress}</span></div>}
                        {device.note && <div className="account-card-note">{device.note}</div>}
                        <div className="account-card-footer"><small>أضيف في {formatDate(device.createdAt)}</small><div><button type="button" onClick={() => beginEditDevice(device)}>تعديل</button><button type="button" className="danger" onClick={() => deleteDevice(device)} disabled={busy}>حذف</button></div></div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="account-section-heading">
                  <div><span className="account-eyebrow">MY PLAYLISTS</span><h2>السيرفرات وقوائم التشغيل</h2><p>أضف أكثر من مصدر، وعدّل بيانات الدخول أو احذف أي سيرفر متى شئت.</p></div>
                  <button type="button" className="account-primary-button" onClick={beginAddServer} disabled={busy || servers.length >= 20}>＋ إضافة سيرفر</button>
                </div>

                {showServerForm && (
                  <form className="account-editor" onSubmit={saveServer}>
                    <div className="account-editor-heading"><strong>{editingServerId ? "تعديل السيرفر" : "إضافة سيرفر أو قائمة تشغيل"}</strong><button type="button" onClick={() => setShowServerForm(false)} aria-label="إغلاق">×</button></div>
                    <div className="account-form-grid">
                      <label><span>اسم المصدر *</span><input value={serverDraft.name} onChange={(e) => setServerDraft({ ...serverDraft, name: e.target.value })} minLength={2} maxLength={60} required placeholder="سيرفر المنزل" /></label>
                      <label><span>نوع الاتصال *</span><select value={serverDraft.type} onChange={(e) => setServerDraft({ ...serverDraft, type: e.target.value as "xtream" | "m3u" })}><option value="xtream">Xtream Codes</option><option value="m3u">M3U / M3U8</option></select></label>
                      {serverDraft.type === "xtream" ? (
                        <>
                          <label className="account-form-full"><span>رابط السيرفر *</span><input dir="ltr" className="account-ltr-input" value={serverDraft.serverUrl} onChange={(e) => setServerDraft({ ...serverDraft, serverUrl: e.target.value })} placeholder="https://server.example:8080" required /></label>
                          <label><span>اسم المستخدم *</span><input dir="ltr" className="account-ltr-input" value={serverDraft.username} onChange={(e) => setServerDraft({ ...serverDraft, username: e.target.value })} maxLength={160} required /></label>
                          <label><span>كلمة المرور {editingServerId ? "" : "*"}</span><input dir="ltr" className="account-ltr-input" type="password" autoComplete="new-password" value={serverDraft.password} onChange={(e) => setServerDraft({ ...serverDraft, password: e.target.value })} maxLength={256} placeholder={editingServerId ? "اتركها فارغة للاحتفاظ بكلمة المرور" : "كلمة مرور مزوّد الخدمة"} required={!editingServerId} /></label>
                        </>
                      ) : (
                        <label className="account-form-full"><span>رابط قائمة M3U / M3U8 *</span><input dir="ltr" className="account-ltr-input" value={serverDraft.playlistUrl} onChange={(e) => setServerDraft({ ...serverDraft, playlistUrl: e.target.value })} placeholder="https://example.com/playlist.m3u" required /></label>
                      )}
                      <label className="account-form-full"><span>رابط EPG <small>(اختياري)</small></span><input dir="ltr" className="account-ltr-input" value={serverDraft.epgUrl} onChange={(e) => setServerDraft({ ...serverDraft, epgUrl: e.target.value })} placeholder="https://example.com/epg.xml" /></label>
                    </div>
                    <p className="account-editor-note">بيانات الدخول وروابط القوائم تُشفّر قبل حفظها. هذه الصفحة تحفظ المصدر في حسابك؛ تشغيل القنوات يتم من التطبيق ومزوّدك مباشرة.</p>
                    <div className="account-editor-actions"><button className="account-primary-button" type="submit" disabled={busy}>{busy ? "جارٍ الحفظ…" : editingServerId ? "حفظ التعديلات" : "حفظ السيرفر"}</button><button type="button" className="account-secondary-button" onClick={() => setShowServerForm(false)}>إلغاء</button></div>
                  </form>
                )}

                {servers.length === 0 && !showServerForm ? (
                  <div className="account-empty"><span>▤</span><h3>لا توجد قوائم تشغيل محفوظة</h3><p>أضف سيرفر Xtream أو رابط M3U لإدارته من حسابك.</p><button className="account-primary-button" type="button" onClick={beginAddServer}>إضافة أول سيرفر</button></div>
                ) : (
                  <div className="account-card-grid">
                    {servers.map((server) => (
                      <article className="account-item-card" key={server.id}>
                        <div className="account-item-card-top"><span className="account-item-icon">▤</span><span className="account-item-tag">{server.type === "xtream" ? "XTREAM CODES" : "M3U / M3U8"}</span></div>
                        <h3>{server.name}</h3>
                        <p className="account-server-url" dir="ltr">{server.type === "xtream" ? server.serverUrl : server.playlistUrl}</p>
                        {server.type === "xtream" && <div className="account-card-detail"><small>اسم المستخدم</small><span dir="ltr">{server.username}</span></div>}
                        {server.epgUrl && <div className="account-card-detail"><small>EPG</small><span>مضاف</span></div>}
                        <div className="account-card-footer"><small>آخر تعديل {formatDate(server.updatedAt)}</small><div><button type="button" onClick={() => beginEditServer(server)}>تعديل</button><button type="button" className="danger" onClick={() => deleteServer(server)} disabled={busy}>حذف</button></div></div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        </div>

        <footer className="account-footer"><span>Target IPTV Player © 2026</span><span>مشغّل IPTV فقط · اشتراك المحتوى غير مشمول</span><Link href="/privacy-policy">الخصوصية</Link></footer>
      </div>
    </main>
  );
}
