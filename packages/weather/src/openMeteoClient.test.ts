import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchOpenMeteoForecast } from "./openMeteoClient";

describe("fetchOpenMeteoForecast", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("呼び出し元の fetch オプションを保ったまま待ち時間の上限を付ける", async () => {
    const fetchMock = vi.fn(async () => Response.json({ hourly: {} }));
    vi.stubGlobal("fetch", fetchMock);

    await fetchOpenMeteoForecast({
      latitude: 35.6,
      longitude: 139.3,
      startDate: "2026-06-04",
      endDate: "2026-06-06",
      fetchOptions: { cache: "force-cache" },
    });

    const [, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(init.cache).toBe("force-cache");
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });
});
