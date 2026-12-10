import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BuildQuestion, PickQuestion } from "@/components/QuizQuestion";
import { WORDS } from "@/lib/words";
import { playQuizFeedback } from "@/lib/audio";
import { FirstQuiz } from "@/components/FirstQuiz";

vi.mock("@/lib/audio", () => ({ playUnit: vi.fn(), playWord: vi.fn(), playQuizFeedback: vi.fn(), preloadQuizFeedback: vi.fn(), stopAudio: vi.fn() }));
afterEach(cleanup);
beforeEach(() => vi.clearAllMocks());

describe("Quiz selection feedback", () => {
  it("keeps chosen build sounds highlighted and prevents duplicate taps", () => {
    const w = WORDS[0];
    if (!w) throw new Error("Missing curriculum word");
    const done = vi.fn();
    render(<BuildQuestion w={w} words={WORDS} onDone={done} />);
    for (const [i, u] of w.units.entries()) {
      const tile = screen.getByRole("button", { name: `Choose sound ${u}` });
      fireEvent.click(tile);
      expect(tile).toHaveAttribute("aria-pressed", "true");
      expect(tile).toBeDisabled();
      expect(tile).toHaveClass("bg-primary", "text-primary-foreground");
      fireEvent.click(tile);
      expect(done).toHaveBeenCalledTimes(i === w.units.length - 1 ? 1 : 0);
      expect(playQuizFeedback).toHaveBeenCalledTimes(i === w.units.length - 1 ? 1 : 0);
    }
    expect(done).toHaveBeenCalledWith(true);
    expect(playQuizFeedback).toHaveBeenCalledWith(true);
    expect(screen.getByRole("status")).toHaveTextContent("Correct!");
  });

  it("stacks answers and keeps correct feedback after answering", () => {
    const w = WORDS[0];
    if (!w) throw new Error("Missing curriculum word");
    const done = vi.fn();
    render(<PickQuestion w={w} opts={WORDS.slice(0, 4)} mode="picture" onDone={done} />);
    expect(screen.getByLabelText("Answer choices")).toHaveClass("grid-cols-1");
    const answer = screen.getByRole("button", { name: w.ar });
    fireEvent.click(answer);
    expect(answer).toHaveAttribute("aria-pressed", "true");
    expect(answer).toHaveClass("bg-primary");
    expect(done).toHaveBeenCalledWith(true);
    expect(playQuizFeedback).toHaveBeenCalledExactlyOnceWith(true);
    expect(screen.getAllByRole("button").every((button) => button.hasAttribute("disabled"))).toBe(true);
  });

  it("plays gentle wrong-answer feedback once for listen and picture quizzes", () => {
    const w = WORDS[0], other = WORDS[1];
    if (!w || !other) throw new Error("Missing curriculum words");
    for (const mode of ["listen", "picture"] as const) {
      vi.clearAllMocks();
      const done = vi.fn();
      render(<PickQuestion w={w} opts={[w, other]} mode={mode} onDone={done} />);
      fireEvent.click(screen.getByRole("button", { name: other.ar }));
      fireEvent.click(screen.getByRole("button", { name: other.ar }));
      expect(playQuizFeedback).toHaveBeenCalledExactlyOnceWith(false);
      expect(done).toHaveBeenCalledExactlyOnceWith(false);
      cleanup();
    }
  });

  it("plays wrong feedback only after a complete incorrect built word", () => {
    const w = WORDS[0];
    if (!w) throw new Error("Missing curriculum word");
    render(<BuildQuestion w={w} words={WORDS} onDone={vi.fn()} />);
    for (const u of [...w.units].reverse()) fireEvent.click(screen.getByRole("button", { name: `Choose sound ${u}` }));
    expect(playQuizFeedback).toHaveBeenCalledExactlyOnceWith(false);
  });

  it("gives onboarding quizzes both sounds without replay on disabled answers", () => {
    render(<FirstQuiz level="beginner" onFinish={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "لَ" }));
    fireEvent.click(screen.getByRole("button", { name: "لَ" }));
    expect(playQuizFeedback).toHaveBeenCalledExactlyOnceWith(false);
    fireEvent.click(screen.getByRole("button", { name: "كَ" }));
    expect(playQuizFeedback).toHaveBeenLastCalledWith(true);
    expect(playQuizFeedback).toHaveBeenCalledTimes(2);
  });
});