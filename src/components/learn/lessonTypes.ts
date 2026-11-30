/**
 * Уроки «Навчання»: теорія з візуальною схемою + практика (вибір відповіді).
 * Жодних ігор — лише картки, схеми і питання. Усі тексти й схеми — дані,
 * тож урок редагується без зміни коду екранів.
 */

/** Колір підсвітки частини коду (легенда під схемою). */
export type MarkColor = "tag" | "attr" | "value" | "text" | "prop" | "sel";

export type SchemeIcon = "user" | "browser" | "server" | "page" | "bolt" | "gear";

export interface TreeNode {
  label: string;
  children?: TreeNode[];
}

export type Scheme =
  /** код з підписаними частинами */
  | { kind: "code"; lines: string[]; marks?: { text: string; label: string; color: MarkColor }[] }
  /** код → як це показує браузер (справжній HTML у маленькому «браузері») */
  | { kind: "preview"; code?: string[]; html: string; css?: string; height?: number }
  /** кроки зі стрілками */
  | { kind: "flow"; steps: { icon: SchemeIcon; label: string; note?: string }[] }
  /** дерево вкладених тегів */
  | { kind: "tree"; root: TreeNode }
  /** шари коробки, від зовнішнього до вмісту */
  | { kind: "box"; layers: { label: string; note: string }[] }
  /** дві колонки поруч */
  | { kind: "compare"; mono?: boolean; left: { title: string; good?: boolean; items: string[] }; right: { title: string; good?: boolean; items: string[] } }
  /** таблиця «код → що робить» */
  | { kind: "pairs"; rows: [string, string][] }
  /** рядки flex-контейнера з різним justify-content */
  | { kind: "flex"; rows: ("flex-start" | "center" | "space-between" | "flex-end")[] }
  /** зразки кольорів */
  | { kind: "swatches"; items: { code: string; color: string; label: string }[] }
  /** код → що надрукує програма (консоль) */
  | { kind: "run"; code: string[]; output: string[]; input?: string }
  /** таблиця: заголовок + рядки; hi — номер рядка, який підсвітити */
  | { kind: "table"; head: string[]; rows: string[][]; hi?: number };

export interface TheoryCard {
  title: string;
  text: string;
  scheme: Scheme;
}

export interface PracticeQuestion {
  q: string;
  /** необов’язковий шматок коду до питання */
  code?: string[];
  /** ПЕРША відповідь — правильна; на екрані порядок перемішується */
  options: string[];
  /** пояснення після відповіді */
  explain: string;
}

export interface Lesson {
  id: string;
  title: string;
  sub: string;
  theory: TheoryCard[];
  practice: PracticeQuestion[];
}

/** Нагорода за перше проходження уроку. */
export const LESSON_REWARD = { xp: 20, bits: 10 };
