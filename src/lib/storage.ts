import { neon } from "@neondatabase/serverless";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { join } from "node:path";
import { check, type Space } from "./market";
import { seed } from "./seed";
import { mutate, type Payload } from "./actions";

const dir = join(process.cwd(), ".voucher-data");
const file = (id: string) => join(dir, id + ".json");
const db = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
export class Conflict extends Error {}
export async function read(id: string): Promise<Space> {
  check(
    typeof id === "string" && /^[a-f0-9-]{36}$/.test(id),
    "잘못된 체험 링크예요.",
  );
  if (db) {
    const [row] = await db`SELECT payload FROM voucher_spaces WHERE id=${id}`;
    check(row, "공유 링크를 확인해 주세요.");
    return row.payload;
  }
  return JSON.parse(await readFile(file(id), "utf8"));
}
export async function create() {
  const space = seed(crypto.randomUUID());
  if (db) {
    await db`CREATE TABLE IF NOT EXISTS voucher_spaces (id uuid PRIMARY KEY, version int NOT NULL, payload jsonb NOT NULL)`;
    await db`INSERT INTO voucher_spaces VALUES (${space.id},1,${JSON.stringify(space)}::jsonb)`;
  } else {
    await mkdir(dir, { recursive: true });
    await writeFile(file(space.id), JSON.stringify(space), {
      flag: "wx",
      mode: 0o600,
    });
  }
  return space;
}
// One local Next server. Serialize the compare-and-swap across route reloads.
const pending = globalThis as typeof globalThis & {
  voucherWrite?: Promise<void>;
};
export async function update(a: Payload) {
  const space = await read(String(a.id));
  if (space.version !== a.version) throw new Conflict();
  await mutate(space, a);
  space.version++;
  if (db) {
    const rows =
      await db`UPDATE voucher_spaces SET version=${space.version}, payload=${JSON.stringify(space)}::jsonb WHERE id=${space.id} AND version=${space.version - 1} RETURNING id`;
    if (!rows.length) throw new Conflict();
  } else {
    const write = (pending.voucherWrite ?? Promise.resolve()).then(async () => {
      if ((await read(space.id)).version !== space.version - 1)
        throw new Conflict();
      const target = file(space.id);
      await writeFile(target + ".tmp", JSON.stringify(space), { mode: 0o600 });
      await rename(target + ".tmp", target);
    });
    pending.voucherWrite = write.catch(() => {});
    await write;
  }
  return space;
}
