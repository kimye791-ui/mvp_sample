"use client";

import { useActionState } from "react";
import {
  checkInAction,
  checkInPickedAction,
  checkInRememberedAction,
  type CheckInState,
} from "./actions";
import { CheckInForm } from "./check-in-form";
import { RememberedCheckIn } from "./remembered-check-in";
import { NewDeviceCheckIn } from "./new-device-check-in";

export type CheckInView =
  | { kind: "new" } // 멤버가 아직 없는 모임방: 바로 이름 입력 (S4)
  | { kind: "pick"; members: { id: string; name: string }[] } // 기억된 멤버 없음: 처음/전에 체크 (S10)
  | { kind: "remembered"; name: string; day: string } // 기억된 멤버: 버튼 하나 (S9)
  | { kind: "already"; day: string }; // 기억된 멤버가 이미 체크함 (S9)

const idle: CheckInState = { status: "idle" };

// 출석 체크 결과를 한곳에서 기억한다.
// 체크하면서 멤버 쿠키를 저장하면 Next.js가 페이지를 곧바로 다시 그리는데(이때 view가 "already"로 바뀜),
// 이 컴포넌트는 같은 자리에 남아 있으므로 방금 받은 "체크 완료" 결과가 지워지지 않는다.
export function CheckInPanel({ checkCode, view }: { checkCode: string; view: CheckInView }) {
  const [newState, newAction, newPending] = useActionState(checkInAction.bind(null, checkCode), idle);
  const [rememberedState, rememberedAction, rememberedPending] = useActionState(
    checkInRememberedAction.bind(null, checkCode),
    idle,
  );
  const [pickedState, pickedAction, pickedPending] = useActionState(
    checkInPickedAction.bind(null, checkCode),
    idle,
  );

  const finished = [newState, rememberedState, pickedState].find(
    (s) => s.status === "done" || s.status === "already",
  );

  // 체크 완료 (D10: 멤버는 취소할 수 없고, 잘못되면 운영진에게 알린다)
  if (finished?.status === "done") {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-lg font-semibold">
          {finished.name}님, {finished.day} 출석 체크 완료!
        </p>
        <p className="text-sm text-zinc-500">잘못 체크했다면 운영진에게 알려 주세요</p>
      </div>
    );
  }

  if (finished?.status === "already") {
    return <p className="text-lg">이미 체크했어요 ({finished.day})</p>;
  }

  switch (view.kind) {
    case "already":
      return <p className="text-lg">이미 체크했어요 ({view.day})</p>;
    case "remembered":
      return (
        <RememberedCheckIn
          name={view.name}
          day={view.day}
          formAction={rememberedAction}
          pending={rememberedPending}
          state={rememberedState}
        />
      );
    case "pick":
      return (
        <NewDeviceCheckIn
          members={view.members}
          pickAction={pickedAction}
          pickPending={pickedPending}
          pickState={pickedState}
          newForm={<CheckInForm formAction={newAction} pending={newPending} state={newState} />}
        />
      );
    case "new":
      return <CheckInForm formAction={newAction} pending={newPending} state={newState} />;
  }
}
