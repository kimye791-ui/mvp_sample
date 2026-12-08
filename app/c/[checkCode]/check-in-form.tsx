"use client";

import { useActionState } from "react";
import { checkInAction, type CheckInState } from "./actions";

const initialState: CheckInState = { status: "idle" };

export function CheckInForm({ checkCode }: { checkCode: string }) {
  const [state, formAction, pending] = useActionState(
    checkInAction.bind(null, checkCode),
    initialState,
  );

  // 체크 완료 (D10: 멤버는 취소할 수 없고, 잘못되면 운영진에게 알린다)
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

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <label htmlFor="name" className="text-sm font-medium">
        이름
      </label>
      <input
        id="name"
        name="name"
        type="text"
        placeholder="예: 김민지"
        autoComplete="name"
        className="rounded border border-zinc-300 px-3 py-2 text-black"
      />
      {state.status === "error" && (
        <p aria-live="polite" className="text-sm text-red-600">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "체크하는 중…" : "출석 체크"}
      </button>
    </form>
  );
}
