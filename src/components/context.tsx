import { createContext, useContext, type FormEvent } from "react";
import { type Space, type Shop, type EventData } from "@/lib/market";
/** 이 브라우저가 쓰는 시연 공간의 저장 이름. 시연 기록이 바뀌면 올린다 */
export const SPACE_KEY = "voucher-space-v5";
export type Page =
  "운영 현황" | "매장 찾기" | "정산 관리" | "사장님" | "참가자";
export type Modal =
  | ""
  | "행사 선택"
  | "새 행사 등록"
  | "매장 상세"
  | "매장 등록"
  | "공유하기"
  | "정산 명세서"
  | "식권 사용"
  | "데이터 출처"
  | "매장 QR"
  | "이용 안내"
  | "활동 기록"
  | "섭외 계획";
export type App = {
  space: Space;
  e: EventData;
  s: Shop;
  page: Page;
  modal: Modal;
  busy: boolean;
  /** 매장 찾기 로딩을 재생 중인 행사 */
  finding: string;
  find: (event: string) => void;
  go: (p: Page, shop?: Shop) => void;
  open: (m: Modal, shop?: Shop) => void;
  select: (event: string) => void;
  ticket: number;
  pick: (n: number) => void;
  run: (
    action: string,
    values?: Record<string, unknown>,
    message?: string,
    stay?: boolean,
  ) => Promise<boolean>;
};
export const Context = createContext<App | null>(null);
export const useApp = () => useContext(Context)!;
export const fields = (ev: FormEvent<HTMLFormElement>) => {
  ev.preventDefault();
  return Object.fromEntries(new FormData(ev.currentTarget));
};
