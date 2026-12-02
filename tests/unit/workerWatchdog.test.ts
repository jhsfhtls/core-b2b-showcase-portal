import { describe, expect, it, vi } from "vitest";
import { WorkerTimeoutError, WorkerWatchdog } from "@/lib/workers/workerWatchdog";

describe("WorkerWatchdog", () => {
  it("resolves fast tasks without terminating the worker", async () => {
    const watchdog = new WorkerWatchdog(500);
    const terminate = vi.fn();
    const res = await watchdog.run(async () => "ok", { terminate });
    expect(res).toBe("ok");
    expect(terminate).not.toHaveBeenCalled();
  });

  it("terminates hung worker after timeout and allows clean respawn", async () => {
    const watchdog = new WorkerWatchdog(40);
    const terminate = vi.fn();

    await expect(
      watchdog.run(
        () => new Promise<string>((resolve) => setTimeout(() => resolve("late"), 200)),
        { terminate }
      )
    ).rejects.toThrow(WorkerTimeoutError);

    expect(terminate).toHaveBeenCalledTimes(1);

    const respawnTerminate = vi.fn();
    const next = await watchdog.run(async () => 42, { terminate: respawnTerminate });
    expect(next).toBe(42);
    expect(respawnTerminate).not.toHaveBeenCalled();
  });
});
