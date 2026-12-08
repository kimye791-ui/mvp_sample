"use client";

import { useActionState } from "react";
import { createCohortAction, type FormState } from "./actions";

const initialState: FormState = { message: "" };

export function CohortForm({ adminToken }: { adminToken: string }) {
  const [state, formAction, pending] = useActionState(
    createCohortAction.bind(null, adminToken),
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          name="name"
          type="text"
          aria-label="기수 이름"
          placeholder="예: 12월 기수"
          className="flex-1 rounded border border-zinc-300 px-3 py-2 text-black"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {pending ? "만드는 중…" : "기수 만들기"}
        </button>
      </div>
      {state.message && (
        <p aria-live="polite" className="text-sm text-red-600">
          {state.message}
        </p>
      )}
    </form>
  );
}
