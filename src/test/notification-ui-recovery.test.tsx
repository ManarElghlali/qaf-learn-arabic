import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ enable: vi.fn(), disable: vi.fn(async () => {}) }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock("@/lib/reminders", async (orig) => ({
  ...(await orig<typeof import("@/lib/reminders")>()),
  enableReminders: mocks.enable,
  disableReminders: mocks.disable,
}));

import { toast } from "sonner";
import { ReminderToggle } from "@/components/ReminderToggle";


beforeEach(() => { Object.values(mocks).forEach((m) => m.mockReset()); vi.mocked(toast.error).mockReset(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("Daily reminder switch recovers", () => {
  it("shows it is waiting for the phone, then explains a timeout and unlocks", async () => {
    let answer: (r: string) => void = () => {};
    mocks.enable.mockImplementation(() => new Promise((res) => { answer = res; }));
    render(<ReminderToggle on={false} time="19:00" onTimeSaved={() => {}} />);
    const sw = screen.getByRole("switch", { name: "Daily reminder" });
    fireEvent.click(sw);
    expect(screen.getByRole("status")).toHaveTextContent("Waiting for your phone…");
    expect(sw).toBeDisabled();
    await act(async () => { answer("timeout"); });
    expect(sw).not.toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent("Your phone didn't respond");
    expect(toast.error).toHaveBeenCalled();
  });
  it("explains a missing notification module", async () => {
    mocks.enable.mockResolvedValue("unavailable");
    render(<ReminderToggle on={false} time="19:00" onTimeSaved={() => {}} />);
    fireEvent.click(screen.getByRole("switch", { name: "Daily reminder" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Please update Qaf");
  });
  it("unlocks even if turning on throws", async () => {
    mocks.enable.mockRejectedValue(new Error("bridge error"));
    render(<ReminderToggle on={false} time="19:00" onTimeSaved={() => {}} />);
    const sw = screen.getByRole("switch", { name: "Daily reminder" });
    fireEvent.click(sw);
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't set the daily reminder");
    expect(sw).not.toBeDisabled();
  });
});
