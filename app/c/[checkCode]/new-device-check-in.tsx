"use client";

import { useState, type ReactNode } from "react";
import type { CheckInState } from "./actions";

// S10. 이 기기가 기억하는 멤버가 없을 때: 처음 온 사람인지, 전에 체크한 사람인지 고른다.
// "전에 체크한 적 있어요"를 누르면 이 모임방 이름 목록(이름만)에서 골라 체크한다. (결과는 CheckInPanel이 기억한다)
export function NewDeviceCheckIn({
  members,
  pickAction,
  pickPending,
  pickState,
  newForm,
}: {
  members: { id: string; name: string }[];
  pickAction: (formData: FormData) => void;
  pickPending: boolean;
  pickState: CheckInState;
  newForm: ReactNode;
}) {
  const [mode, setMode] = useState<"choose" | "new" | "returning">("choose");

  if (mode === "new") {
    return (
      <div className="flex flex-col gap-3">
        {newForm}
        <button type="button" onClick={() => setMode("choose")} className="self-start text-sm underline">
          ← 뒤로
        </button>
      </div>
    );
  }

  if (mode === "returning") {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-zinc-500">내 이름을 눌러 주세요</p>
        <form action={pickAction} className="flex flex-wrap gap-2">
          {members.map((m) => (
            <button
              key={m.id}
              type="submit"
              name="memberId"
              value={m.id}
              disabled={pickPending}
              className="rounded border border-zinc-300 px-4 py-2 disabled:opacity-50"
            >
              {m.name}
            </button>
          ))}
        </form>
        {pickState.status === "error" && (
          <p aria-live="polite" className="text-sm text-red-600">
            {pickState.message}
          </p>
        )}
        <button type="button" onClick={() => setMode("choose")} className="self-start text-sm underline">
          ← 뒤로
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <button type="button" onClick={() => setMode("new")} className="rounded bg-black px-4 py-3 text-white">
        처음이세요?
      </button>
      <button
        type="button"
        onClick={() => setMode("returning")}
        className="rounded border border-zinc-300 px-4 py-3"
      >
        전에 체크한 적 있어요
      </button>
    </div>
  );
}
