"use client";

import type { CheckInState } from "./actions";

// S9. 같은 기기로 다시 온 멤버: 이름 입력 없이 버튼 하나 (지킬 것 1). (결과는 CheckInPanel이 기억한다)
export function RememberedCheckIn({
  name,
  day,
  formAction,
  pending,
  state,
}: {
  name: string;
  day: string;
  formAction: () => void;
  pending: boolean;
  state: CheckInState;
}) {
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
