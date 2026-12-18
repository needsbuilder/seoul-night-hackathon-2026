import type { Space } from "./market";

/** 공간을 읽거나(body 없음) 바꾼다. 바뀐 것이 없으면 값이 없다 */
export async function api(body?: object, id = "", v = 0) {
  const r = await fetch(
    body ? "/api/event" : "/api/event?id=" + id + "&v=" + v,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  if (r.status === 204) return;
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data as Space;
}
