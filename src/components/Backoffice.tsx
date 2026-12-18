"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, RotateCcw, Trash2, X } from "lucide-react";
import { api } from "@/lib/api";
import { basic, orphans } from "@/lib/backoffice";
import { accepted, type Space } from "@/lib/market";
import { SPACE_KEY } from "./context";

type Ask = {
  title: string;
  text: string;
  yes: string;
  done: string;
  body: Record<string, string>;
};

function Confirm({
  ask,
  busy,
  onYes,
  onClose,
}: {
  ask: Ask;
  busy: boolean;
  onYes: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="manageAsk"
      aria-label={ask.title}
      onCancel={onClose}
      onClick={(ev) => {
        if (ev.target === ref.current) onClose();
      }}
    >
      <div className="stack inset">
        <h2>{ask.title}</h2>
        <p>{ask.text}</p>
        <div className="row">
          <button className="btn full" onClick={onClose}>
            취소
          </button>
          <button className="btn danger full" disabled={busy} onClick={onYes}>
            {busy ? "처리하고 있어요…" : ask.yes}
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function Backoffice() {
  const [space, setSpace] = useState<Space>(),
    [empty, setEmpty] = useState(false),
    [ask, setAsk] = useState<Ask>(),
    [busy, setBusy] = useState(false),
    [toast, say] = useState("");
  const load = () => {
    const id = localStorage.getItem(SPACE_KEY);
    if (!id) return setEmpty(true);
    api(undefined, id)
      .then((data) => data && setSpace(data))
      .catch(() => setEmpty(true));
  };
  useEffect(() => {
    load();
    // 서비스 화면에서 바꾸고 돌아오면 새로 읽는다.
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => say(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  async function run({ body, done }: Ask) {
    if (!space || busy) return;
    setBusy(true);
    try {
      const data = await api({ id: space.id, version: space.version, ...body });
      if (data) setSpace(data);
      say(done);
    } catch (err) {
      say(err instanceof Error ? err.message : "다시 시도해 주세요.");
      load();
    } finally {
      setBusy(false);
      setAsk(undefined);
    }
  }

  const added = space?.shops.filter((s) => !basic(s)) ?? [];
  return (
    <>
      <header>
        <div className="wrap bar">
          <a className="brand" href="/">
            <img src="/icon.svg" width={34} height={34} alt="" />
            골목매니저
          </a>
          <div className="tools">
            <a className="link" href="/">
              서비스로 가기
              <ArrowRight />
            </a>
          </div>
        </div>
      </header>
      <main className="wrap manage">
        <div className="heading">
          <div>
            <h1>데이터 관리</h1>
            <p>
              이 브라우저에서 쓰는 데이터만 지웁니다. 공유 링크로 함께 보는
              사람의 화면에서도 지워져요.
            </p>
          </div>
          {space && (
            <button
              className="btn"
              onClick={() =>
                setAsk({
                  title: "처음 상태로 되돌릴까요?",
                  text: `행사 ${space.events.length}개와 추가한 매장 ${added.length}곳, 제안과 사용 기록을 모두 지우고 기본 행사 1개로 돌아갑니다. 지운 데이터는 되살릴 수 없어요.`,
                  yes: "모두 지우기",
                  done: "처음 상태로 되돌렸어요.",
                  body: { action: "resetSpace" },
                })
              }
            >
              <RotateCcw />
              처음 상태로 되돌리기
            </button>
          )}
        </div>
        {!space ? (
          <section className="panel inset stack">
            <p>
              {empty
                ? "이 브라우저에서 만든 데이터가 없어요. 서비스를 한 번 열면 여기에 나타나요."
                : "데이터를 불러오고 있어요…"}
            </p>
          </section>
        ) : (
          <div className="stack">
            <section className="panel">
              <h2>행사 {space.events.length}개</h2>
              <ul>
                {space.events.map((e) => {
                  const gone = orphans(space, e).length;
                  return (
                    <li key={e.id}>
                      <div>
                        <b>{e.name}</b>
                        <small>
                          {e.date} · {e.venue || "KT&G 상상플래닛"}
                        </small>
                        <small>
                          제안 {e.deals.length}곳 · 확정 {accepted(e).length}곳 ·
                          식권 사용 {e.uses.length}건
                        </small>
                      </div>
                      <div className="manageActions">
                        <button
                          className="btn"
                          disabled={!e.uses.length}
                          onClick={() =>
                            setAsk({
                              title: "사용 기록을 지울까요?",
                              text: `“${e.name}”의 식권 사용 ${e.uses.length}건과 정산 대조 내역을 지웁니다. 제휴한 매장은 그대로 남아요.`,
                              yes: "사용 기록 지우기",
                              done: "사용 기록을 지웠어요.",
                              body: { action: "clearUses", event: e.id },
                            })
                          }
                        >
                          사용 기록 지우기
                        </button>
                        <button
                          className="btn"
                          disabled={!e.deals.length && !e.uses.length}
                          onClick={() =>
                            setAsk({
                              title: "제안 전으로 되돌릴까요?",
                              text: `“${e.name}”의 제안 ${e.deals.length}곳과 대화, 식권 사용 ${e.uses.length}건을 지웁니다. 매장 찾기에서 제안을 다시 보낼 수 있어요.${e.auto ? " 자동 섭외는 꺼집니다." : ""}`,
                              yes: "제안 전으로",
                              done: "제안 전으로 되돌렸어요.",
                              body: { action: "clearDeals", event: e.id },
                            })
                          }
                        >
                          제안 전으로
                        </button>
                        <button
                          className="btn danger"
                          aria-label={`${e.name} 행사 삭제`}
                          title={
                            space.events.length > 1
                              ? undefined
                              : "행사는 하나 이상 있어야 해요"
                          }
                          disabled={space.events.length < 2}
                          onClick={() =>
                            setAsk({
                              title: "행사를 삭제할까요?",
                              text: `“${e.name}”의 제안, 대화, 사용 기록을 모두 지웁니다.${gone ? ` 이 행사 주변에서 불러온 매장 ${gone}곳도 함께 지워요.` : ""} 지운 데이터는 되살릴 수 없어요.`,
                              yes: "행사 삭제",
                              done: "행사를 삭제했어요.",
                              body: { action: "removeEvent", event: e.id },
                            })
                          }
                        >
                          <Trash2 />
                          삭제
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
            <section className="panel">
              <h2>추가한 매장 {added.length}곳</h2>
              {added.length ? (
                <ul>
                  {added.map((s) => (
                    <li key={s.id}>
                      <div>
                        <b>{s.name}</b>
                        <small>
                          {s.info?.category || s.kind} · {s.area} · 최대 {s.max}명
                        </small>
                      </div>
                      <div className="manageActions">
                        <button
                          className="btn danger"
                          aria-label={`${s.name} 매장 삭제`}
                          onClick={() =>
                            setAsk({
                              title: "매장을 삭제할까요?",
                              text: `“${s.name}”과 이 매장의 제안, 식권 사용 기록을 모든 행사에서 지웁니다. 지운 데이터는 되살릴 수 없어요.`,
                              yes: "매장 삭제",
                              done: "매장을 삭제했어요.",
                              body: { action: "removeShop", shop: s.id },
                            })
                          }
                        >
                          <Trash2 />
                          삭제
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  직접 등록하거나 새 행사 장소에서 불러온 매장이 여기에 나타나요.
                  기본 성수 매장 10곳은 지울 수 없어요.
                </p>
              )}
            </section>
          </div>
        )}
      </main>
      {ask && (
        <Confirm
          ask={ask}
          busy={busy}
          onYes={() => run(ask)}
          onClose={() => setAsk(undefined)}
        />
      )}
      {toast && (
        <button role="status" className="toast" onClick={() => say("")}>
          {toast}
          <X />
        </button>
      )}
    </>
  );
}
