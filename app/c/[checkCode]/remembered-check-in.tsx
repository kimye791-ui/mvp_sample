"use client";

import { useActionState } from "react";
import { checkInRememberedAction, type CheckInState } from "./actions";

const initialState: CheckInState = { status: "idle" };

// S9. 같은 기기로 다시 온 멤버: 이름 입력 없이 버튼 하나 (지킬 것 1)
export function RememberedCheckIn({
  checkCode,
  name,
  day,
}: {
  checkCode: string;
  name: string;
  day: string;
}) {
  const [state, formAction, pending] = useActionState(
    checkInRememberedAction.bind(null, checkCode),
    initialState,
  );

  if (state.status === "done") {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-lg font-semibold">
          {state.name}님, {state.day} 출석 체크 완료!
        </p>
        <p className="text-sm text-zinc-500">잘못 체크했다면 운영진에게 알려 주세요</p>
      </div>
    );
  }

  if (state.status === "already") {
    return <p className="text-lg">이미 체크했어요 ({state.day})</p>;
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-4 py-3 text-white disabled:opacity-50"
      >
        {pending ? "체크하는 중…" : `${name}님, ${day} 출석 체크`}
      </button>
      {state.status === "error" && (
        <p aria-live="polite" className="text-sm text-red-600">
          {state.message}
        </p>
      )}
    </form>
  );
}
