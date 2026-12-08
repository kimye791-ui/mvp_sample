"use client";

import { useActionState } from "react";
import { createRoomAction, type CreateRoomState } from "./actions";

const initialState: CreateRoomState = { message: "" };

export function CreateRoomForm() {
  const [state, formAction, pending] = useActionState(createRoomAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <label htmlFor="name" className="text-sm font-medium">
        모임방 이름
      </label>
      <input
        id="name"
        name="name"
        type="text"
        placeholder="예: 화요 독서모임"
        className="rounded border border-zinc-300 px-3 py-2 text-black"
      />
      {state.message && (
        <p aria-live="polite" className="text-sm text-red-600">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "만드는 중…" : "만들기"}
      </button>
    </form>
  );
}
