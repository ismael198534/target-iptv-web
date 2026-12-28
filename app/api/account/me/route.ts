import { NextResponse } from "next/server";
import { authenticatedAccount, publicAccount } from "@/lib/accounts/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const account = await authenticatedAccount(request);
    if (!account) {
      return NextResponse.json({ authenticated: false }, { status: 401, headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.json(
      { authenticated: true, account: publicAccount(account), limits: { devices: 20, servers: 20 } },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 503 });
  }
}
