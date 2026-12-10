import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const never = () => new Promise<never>(() => {});
const LN = {
  checkPermissions: vi.fn(),
  requestPermissions: vi.fn(),
  schedule: vi.fn(),
  cancel: vi.fn(async () => {}),
  getPending: vi.fn(),
  getDeliveredNotifications: vi.fn(),
  addListener: vi.fn(),
};
const bridge = { available: true };
vi.mock("@capacitor/core", () => ({ Capacitor: { isNativePlatform: () => true, getPlatform: () => "ios", isPluginAvailable: () => bridge.available } }));
vi.mock("@capacitor/local-notifications", () => ({ LocalNotifications: LN }));

import { withTimeout, TimeoutError } from "@/lib/timeout";
import { readProgress, update } from "@/lib/progress";
import { enableReminders, sendTestReminder, NATIVE_CALL_MS, PERMISSION_POLL_MS, PERMISSION_PROMPT_MS, reminderNotification, testReminderNotification } from "@/lib/reminders";

beforeEach(() => { vi.useFakeTimers(); bridge.available = true; Object.values(LN).forEach((f) => f.mockReset()); LN.cancel.mockImplementation(async () => {}); update((p) => ({ ...p, reminders: false })); });
afterEach(() => { vi.useRealTimers(); });

describe("Controls unlock after failures", () => {
  it("gives up on a stalled call after its time limit", async () => {
    const p = withTimeout(never(), 1000, "store");
    const check = expect(p).rejects.toBeInstanceOf(TimeoutError);
    await vi.advanceTimersByTimeAsync(1000);
    await check;
  });
  it("frees the Daily reminder switch when the permission sheet never answers", async () => {
    LN.checkPermissions.mockResolvedValue({ display: "prompt" });
    LN.requestPermissions.mockImplementation(never);
    const r = enableReminders("19:00");
    await vi.advanceTimersByTimeAsync(PERMISSION_PROMPT_MS);
    expect(await r).toBe("timeout");
  });
  it("frees the switch when scheduling fails", async () => {
    LN.checkPermissions.mockResolvedValue({ display: "granted" });
    LN.schedule.mockRejectedValue(new Error("boom"));
    expect(await enableReminders("19:00")).toBe("error");
  });
  it("frees the test button when the phone never answers", async () => {
    LN.checkPermissions.mockImplementation(never);
    const r = sendTestReminder();
    await vi.advanceTimersByTimeAsync(NATIVE_CALL_MS);
    expect(await r).toBe("timeout");
  });
  it("reports a missing native notification module instead of hanging", async () => {
    bridge.available = false;
    expect(await enableReminders("19:00")).toBe("unavailable");
    expect(await sendTestReminder()).toBe("unavailable");
    expect(LN.checkPermissions).not.toHaveBeenCalled();
  });
});

describe("Daily reminder turns on right after Allow", () => {
  it("turns on as soon as the phone says allowed, even if the prompt's own answer never arrives", async () => {
    LN.checkPermissions.mockResolvedValueOnce({ display: "prompt" }).mockResolvedValueOnce({ display: "prompt" }).mockResolvedValue({ display: "granted" });
    LN.requestPermissions.mockImplementation(never);
    LN.schedule.mockResolvedValue({ notifications: [] });
    let result = "";
    void enableReminders("19:00").then((r) => { result = r; });
    await vi.advanceTimersByTimeAsync(PERMISSION_POLL_MS * 2);
    expect(result).toBe("on");
    expect(LN.schedule).toHaveBeenCalledTimes(1);
    expect(readProgress().reminders).toBe(true);
  });
  it("schedules with a single call to the phone when notifications are already allowed", async () => {
    LN.checkPermissions.mockResolvedValue({ display: "granted" });
    LN.schedule.mockResolvedValue({ notifications: [] });
    expect(await enableReminders("19:00")).toBe("on");
    expect(LN.requestPermissions).not.toHaveBeenCalled();
    expect(LN.cancel).not.toHaveBeenCalled();
    expect(LN.schedule).toHaveBeenCalledTimes(1);
  });
  it("reports a refusal given on the prompt without waiting for the prompt's own answer", async () => {
    LN.checkPermissions.mockResolvedValueOnce({ display: "prompt" }).mockResolvedValue({ display: "denied" });
    LN.requestPermissions.mockImplementation(never);
    const r = enableReminders("19:00");
    await vi.advanceTimersByTimeAsync(PERMISSION_POLL_MS);
    expect(await r).toBe("denied");
    expect(readProgress().reminders).toBe(false);
  });
  it("leaves the switch off when the phone refuses the schedule", async () => {
    LN.checkPermissions.mockResolvedValue({ display: "granted" });
    LN.schedule.mockRejectedValue(new Error("boom"));
    expect(await enableReminders("19:00")).toBe("error");
    expect(readProgress().reminders).toBe(false);
  });
});

describe("iPhone reminders", () => {
  it("show while Qaf is open", () => {
    expect(reminderNotification("19:00", "en").foreground).toBe(true);
    expect(testReminderNotification(0, "en").foreground).toBe(true);
  });
});
