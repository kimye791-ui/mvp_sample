"use client";

import type { CheckInState } from "./actions";

// S4. 처음 온 멤버: 이름을 한 번 남기고 체크한다. (결과는 CheckInPanel이 기억한다)
export function CheckInForm({
  formAction,
  pending,
  state,
}: {
  formAction: (formData: FormData) => void;
  pending: boolean;
  state: CheckInState;
}) {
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
