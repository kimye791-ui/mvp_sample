"use client";

import { useActionState } from "react";
import { createMeetingAction, type FormState } from "./actions";

const initialState: FormState = { message: "" };

export function MeetingForm({ adminToken }: { adminToken: string }) {
  const [state, formAction, pending] = useActionState(
    createMeetingAction.bind(null, adminToken),
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <input
          name="date"
          type="date"
          aria-label="모임 날짜"
          className="rounded border border-zinc-300 px-3 py-2 text-black"
        />
        <input
          name="time"
          type="time"
          aria-label="시작 시간"
          className="rounded border border-zinc-300 px-3 py-2 text-black"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {pending ? "만드는 중…" : "모임 만들기"}
        </button>
      </div>
      <p className="text-xs text-zinc-500">한국 시간 기준이에요.</p>
      {state.message && (
        <p aria-live="polite" className="text-sm text-red-600">
          {state.message}
        </p>
      )}
    </form>
  );
}
