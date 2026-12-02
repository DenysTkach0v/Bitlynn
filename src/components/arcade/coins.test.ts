import { describe, expect, it } from "vitest";
import { useArcadeStore } from "./useArcadeStore";
import { LESSON_REWARD } from "@/components/learn/lessonTypes";

describe("coins (bits) for lessons", () => {
  it("are paid once per lesson, never twice", () => {
    const before = useArcadeStore.getState().bits;
    expect(useArcadeStore.getState().completeLesson("lg-02", LESSON_REWARD)).toEqual({ firstTime: true });
    expect(useArcadeStore.getState().bits).toBe(before + LESSON_REWARD.bits);
    expect(useArcadeStore.getState().completeLesson("lg-02", LESSON_REWARD)).toEqual({ firstTime: false });
    expect(useArcadeStore.getState().bits).toBe(before + LESSON_REWARD.bits);
  });
});
