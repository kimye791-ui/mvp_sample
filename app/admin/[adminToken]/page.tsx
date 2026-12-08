import { Suspense } from "react";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { getRoomByAdminToken } from "@/lib/rooms";

// 관리 링크가 검색엔진에 남지 않게 한다.
export const metadata: Metadata = { robots: { index: false, follow: false } };

// S1. 관리 홈 — 관리 토큰을 아는 운영자만 볼 수 있다 (D1).
// 주소의 토큰(params)은 요청 때 정해지는 값이라 Suspense 안에서 읽는다.
export default function AdminPage({ params }: PageProps<"/admin/[adminToken]">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 p-6">
      <Suspense fallback={<p>불러오는 중…</p>}>
        <AdminHome params={params} />
      </Suspense>
    </main>
  );
}

async function AdminHome({ params }: { params: PageProps<"/admin/[adminToken]">["params"] }) {
  const { adminToken } = await params;
  const room = await getRoomByAdminToken(adminToken);

  if (!room) {
    return <p className="text-lg">없는 관리 링크예요</p>;
  }

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  const origin = `${proto}://${host}`;

  const adminUrl = `${origin}/admin/${room.admin_token}`;
  const checkUrl = `${origin}/c/${room.check_code}`;

  return (
    <>
      <h1 className="text-xl font-bold">{room.name}</h1>

      <section className="flex flex-col gap-1">
        <h2 className="font-semibold">관리 링크</h2>
        <p className="text-sm text-zinc-500">
          운영진끼리만 나눠 가지세요. 이 링크를 아는 사람은 누구나 출석을 고칠 수 있어요.
        </p>
        <code data-testid="admin-url" className="break-all rounded bg-zinc-100 p-2 text-sm text-black">
          {adminUrl}
        </code>
      </section>

      <section className="flex flex-col gap-1">
        <h2 className="font-semibold">출석 링크</h2>
        <p className="text-sm text-zinc-500">멤버에게 공지할 때 이 링크를 함께 알려 주세요.</p>
        <code data-testid="check-url" className="break-all rounded bg-zinc-100 p-2 text-sm text-black">
          {checkUrl}
        </code>
      </section>
    </>
  );
}
