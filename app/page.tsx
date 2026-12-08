import { CreateRoomForm } from "./create-room-form";

// S1. 모임방 만들기
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-6">
      <h1 className="text-xl font-bold">모임방 만들기</h1>
      <CreateRoomForm />
    </main>
  );
}
