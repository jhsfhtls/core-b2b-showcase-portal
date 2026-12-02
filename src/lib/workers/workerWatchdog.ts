export class WorkerTimeoutError extends Error {
  readonly timeoutMs: number;

  constructor(timeoutMs: number) {
    super(`DuckDB-Wasm worker query exceeded ${timeoutMs}ms timeout and was terminated.`);
    this.name = "WorkerTimeoutError";
    this.timeoutMs = timeoutMs;
  }
}

export interface WatchdogHandle {
  terminate: () => void;
}

export class WorkerWatchdog {
  readonly timeoutMs: number;

  constructor(timeoutMs = 3000) {
    this.timeoutMs = timeoutMs;
  }

  async run<T>(task: () => Promise<T>, handle: WatchdogHandle): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let settled = false;

    const timeoutPromise = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        try {
          handle.terminate();
        } finally {
          reject(new WorkerTimeoutError(this.timeoutMs));
        }
      }, this.timeoutMs);
    });

    try {
      const result = await Promise.race([
        task().then((val) => {
          settled = true;
          return val;
        }),
        timeoutPromise,
      ]);
      return result;
    } finally {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
    }
  }
}
