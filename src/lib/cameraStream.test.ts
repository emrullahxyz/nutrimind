import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCameraStream } from "./camera";
import { cameraDiag } from "./cameraDiag";

const hooks = vi.hoisted(() => ({
  values: [] as unknown[],
  cursor: 0,
  effects: [] as Array<{ deps: unknown[]; cleanup?: () => void }>,
  pending: [] as Array<() => void>,
}));

vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  useCallback: (fn: unknown) => fn,
  useRef: (value: unknown) => {
    const index = hooks.cursor++;
    return (hooks.values[index] ??= { current: value });
  },
  useState: (value: unknown) => {
    const index = hooks.cursor++;
    if (!(index in hooks.values)) hooks.values[index] = value;
    return [hooks.values[index], (next: unknown) => {
      hooks.values[index] = typeof next === "function" ? next(hooks.values[index]) : next;
    }];
  },
  useEffect: (effect: () => (() => void) | void, deps: unknown[]) => {
    const index = hooks.cursor++;
    const previous = hooks.effects[index];
    if (previous && deps.every((dep, i) => Object.is(dep, previous.deps[i]))) return;
    hooks.pending.push(() => {
      previous?.cleanup?.();
      hooks.effects[index] = { deps, cleanup: effect() || undefined };
    });
  },
}));

const devices = [
  { kind: "videoinput", deviceId: "front", label: "Front Camera" },
  { kind: "videoinput", deviceId: "back", label: "Back Camera" },
  { kind: "videoinput", deviceId: "ultra", label: "Back Ultra Wide Camera" },
];

function stream(deviceId: string, facingMode: string) {
  const track = {
    stop: vi.fn(),
    getSettings: () => ({ deviceId, facingMode, width: 1280, height: 720 }),
    applyConstraints: async () => {},
  };
  return { getTracks: () => [track], getVideoTracks: () => [track] } as unknown as MediaStream;
}

type TestVideo = EventTarget & {
  srcObject: MediaStream | null;
  videoWidth: number;
  videoHeight: number;
  clientWidth: number;
  clientHeight: number;
  readyState: number;
  paused: boolean;
  play: () => Promise<void>;
  requestVideoFrameCallback?: HTMLVideoElement["requestVideoFrameCallback"];
  cancelVideoFrameCallback?: HTMLVideoElement["cancelVideoFrameCallback"];
};
let video: TestVideo;
function render(active = true, androidStandalone = false) {
  hooks.cursor = 0;
  const result = useCameraStream(active, { androidStandalone });
  result.videoRef.current = result.error ? null : video as unknown as HTMLVideoElement;
  hooks.pending.splice(0).forEach((effect) => effect());
  return result;
}

beforeEach(() => {
  hooks.values = [];
  hooks.effects = [];
  hooks.pending = [];
  cameraDiag.clear();
  video = Object.assign(new EventTarget(), {
    srcObject: null, videoWidth: 1280, videoHeight: 720, clientWidth: 354, clientHeight: 684,
    readyState: 2, paused: true, play: async () => { video.paused = false; },
  });
  vi.useFakeTimers();
  vi.stubGlobal("window", { setTimeout, clearTimeout });
  vi.stubGlobal("document", Object.assign(new EventTarget(), { hidden: false }));
});

afterEach(() => {
  hooks.effects.forEach((effect) => effect?.cleanup?.());
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function media(getUserMedia: ReturnType<typeof vi.fn>, list = devices) {
  vi.stubGlobal("navigator", {
    mediaDevices: { getUserMedia, enumerateDevices: async () => list },
  });
}

async function settle(androidStandalone = false) {
  await vi.runAllTimersAsync();
  return render(true, androidStandalone);
}

describe("useCameraStream acquisition", () => {
  it("uses strict facing after a failed device request and wrong-facing fallback", async () => {
    const front = stream("front", "user");
    const fallback = stream("front", "user");
    const back = stream("back", "environment");
    const acquire = vi.fn()
      .mockResolvedValueOnce(front)
      .mockRejectedValueOnce(new DOMException("busy", "NotReadableError"))
      .mockResolvedValueOnce(fallback)
      .mockResolvedValueOnce(back)
      .mockResolvedValue(back);
    media(acquire);
    render();
    expect((await settle()).ready).toBe(true);
    expect(video.srcObject).toBe(back);
    expect(acquire.mock.calls[3]?.[0].video.facingMode).toEqual({ exact: "environment" });
    expect(fallback.getTracks()[0].stop).toHaveBeenCalled();
    expect(cameraDiag.entries().map((entry) => entry.requested)).toEqual([
      "facingMode.ideal=environment", "deviceId.exact=back",
      "facingMode.ideal=environment", "facingMode.exact=environment",
    ]);
    render(false);
    render(true);
    await settle();
    expect(acquire.mock.calls[4]?.[0].video.deviceId).toEqual({ exact: "back" });
  });

  it("does not attach a measured wrong-facing final stream or retry forever", async () => {
    const front = stream("front", "user");
    const acquire = vi.fn().mockImplementation(async () => stream("front", "user"));
    acquire.mockResolvedValueOnce(front);
    media(acquire, devices.map((device) => ({ ...device, label: "Unknown Camera" })));
    render();
    const result = await settle();
    expect(result.ready).toBe(false);
    expect(result.error).not.toBeNull();
    expect(video.srcObject).toBeNull();
    expect(acquire).toHaveBeenCalledTimes(2);
  });

  it("preserves the observed fallback lens rather than caching the unavailable target", async () => {
    const acquire = vi.fn()
      .mockResolvedValueOnce(stream("ultra", "environment"))
      .mockRejectedValueOnce(new DOMException("gone", "OverconstrainedError"))
      .mockResolvedValue(stream("ultra", "environment"));
    media(acquire);
    render();
    await settle();
    const fallbackEntry = cameraDiag.entries().at(-1);
    expect(fallbackEntry?.requested).toBe("facingMode.ideal=environment");
    render(false);
    render(true);
    await settle();
    expect(acquire.mock.calls[3]?.[0].video.deviceId).toBeUndefined();
  });

  it("retains single-webcam fallback even when rear facing is unavailable", async () => {
    const webcam = stream("webcam", "user");
    const acquire = vi.fn()
      .mockResolvedValueOnce(webcam)
      .mockRejectedValueOnce(new DOMException("no rear", "OverconstrainedError"))
      .mockResolvedValue(webcam);
    media(acquire, [{ kind: "videoinput", deviceId: "webcam", label: "Integrated Camera" }]);
    render();
    expect((await settle()).ready).toBe(true);
    expect(video.srcObject).toBe(webcam);
    expect(acquire).toHaveBeenCalledTimes(3);
  });

  it("does not request fallback after a cached acquisition was cancelled", async () => {
    let rejectPending!: (error: Error) => void;
    const acquire = vi.fn()
      .mockResolvedValueOnce(stream("back", "environment"))
      .mockImplementationOnce(() => new Promise((_resolve, reject) => { rejectPending = reject; }))
      .mockResolvedValue(stream("back", "environment"));
    media(acquire);
    render();
    await settle();
    render(false);
    render(true);
    render(false);
    rejectPending(new Error("device gone"));
    await vi.runAllTimersAsync();
    expect(acquire).toHaveBeenCalledTimes(2);
  });

  it("releases the local stream if page hides before focus setup finishes", async () => {
    let finishFocus!: () => void;
    const active = stream("back", "environment");
    active.getVideoTracks()[0].applyConstraints = () => new Promise<void>((resolve) => { finishFocus = resolve; });
    media(vi.fn().mockResolvedValue(active));
    render();
    await vi.runAllTimersAsync();
    Object.assign(document, { hidden: true });
    document.dispatchEvent(new Event("visibilitychange"));
    finishFocus();
    await vi.runAllTimersAsync();
    expect(active.getTracks()[0].stop).toHaveBeenCalled();
    expect(video.srcObject).toBeNull();
  });

  it("records initial acquisition failures with their actual constraints", async () => {
    media(vi.fn().mockRejectedValue(new DOMException("denied", "NotAllowedError")));
    render();
    expect((await settle()).error).not.toBeNull();
    expect(cameraDiag.entries()[0]).toMatchObject({
      attempt: 1, requested: "facingMode.ideal=environment", result: "failed",
    });
  });
});

describe("Android standalone camera", () => {
  it("attaches a promptly acquired stream after retrying a permission error", async () => {
    const rear = stream("back", "environment");
    const acquire = vi.fn()
      .mockRejectedValueOnce(new DOMException("Permission denied", "NotAllowedError"))
      .mockResolvedValueOnce(rear);
    media(acquire);
    render(true, true);
    const denied = await settle(true);
    expect(denied.error).not.toBeNull();
    denied.retry();
    render(true, true);
    expect((await settle(true)).ready).toBe(true);
    expect(video.srcObject).toBe(rear);
    expect(acquire).toHaveBeenCalledTimes(2);
  });

  it("uses the browser's verified rear stream without waiting for the device list", async () => {
    const first = stream("ultra", "environment");
    const acquire = vi.fn().mockResolvedValue(first);
    vi.stubGlobal("navigator", { mediaDevices: {
      getUserMedia: acquire, enumerateDevices: () => new Promise(() => {}),
    } });
    render(true, true);
    expect((await settle(true)).ready).toBe(true);
    expect(video.srcObject).toBe(first);
    expect(acquire).toHaveBeenCalledTimes(1);
    expect(first.getTracks()[0].stop).not.toHaveBeenCalled();
  });

  it("recovers when the first stream is the front camera", async () => {
    const front = stream("front", "user");
    const rear = stream("back", "environment");
    const acquire = vi.fn().mockResolvedValueOnce(front).mockResolvedValueOnce(rear);
    media(acquire);
    render(true, true);
    expect((await settle(true)).ready).toBe(true);
    expect(front.getTracks()[0].stop).toHaveBeenCalledOnce();
    expect(video.srcObject).toBe(rear);
    expect(acquire).toHaveBeenCalledTimes(2);
  });

  it("corrects an explicitly labeled auxiliary stream when a named primary rear camera is available", async () => {
    const auxiliary = stream("ultra", "environment");
    Object.defineProperty(auxiliary.getVideoTracks()[0], "label", { value: "Back Ultra Wide Camera" });
    const main = stream("back", "environment");
    const acquire = vi.fn().mockResolvedValueOnce(auxiliary).mockResolvedValueOnce(main);
    media(acquire, [
      { kind: "videoinput", deviceId: "generic", label: "camera2 0, facing back" },
      ...devices,
    ]);
    render(true, true);
    expect((await settle(true)).ready).toBe(true);
    expect(video.srcObject).toBe(main);
    expect(acquire).toHaveBeenCalledTimes(2);
    expect(acquire.mock.calls[1][0].video.deviceId).toEqual({ exact: "back" });
  });

  it("requests a saved rear camera directly and clears it if it is unavailable", async () => {
    const key = "nutrimind:android-rear-camera";
    const storage = new Map([[key, "old"]]);
    Object.assign(window, { localStorage: {
      getItem: (id: string) => storage.get(id) ?? null,
      removeItem: (id: string) => storage.delete(id),
    } });
    const rear = stream("ultra", "environment");
    const acquire = vi.fn()
      .mockRejectedValueOnce(new DOMException("stale", "OverconstrainedError"))
      .mockResolvedValue(rear);
    media(acquire);
    render(true, true);
    expect((await settle(true)).ready).toBe(true);
    expect(video.srcObject).toBe(rear);
    expect(acquire.mock.calls.map(([request]) => request.video)).toEqual([
      expect.objectContaining({ deviceId: { exact: "old" } }),
      expect.objectContaining({ facingMode: { ideal: "environment" } }),
    ]);
    expect(storage.has(key)).toBe(false);
    hooks.effects.forEach((effect) => effect.cleanup?.());
    hooks.values = [];
    hooks.effects = [];
    render(true, true);
    await settle(true);
    expect(acquire.mock.calls[2][0].video.facingMode).toEqual({ ideal: "environment" });
  });

  it("uses the saved camera when the browser omits direction metadata", async () => {
    Object.assign(window, { localStorage: {
      getItem: (key: string) => key === "nutrimind:android-rear-camera" ? "preferred" : null,
    } });
    const rear = stream("preferred", "");
    const acquire = vi.fn().mockResolvedValue(rear);
    media(acquire, [...devices, { kind: "videoinput", label: "", deviceId: "preferred" }]);
    render(true, true);
    expect((await settle(true)).ready).toBe(true);
    expect(video.srcObject).toBe(rear);
    expect(acquire).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      video: expect.objectContaining({ deviceId: { exact: "preferred" } }),
    }));
  });

  it("attaches the preview with focus pending and enables capture on the first frame", async () => {
    const rear = stream("back", "environment");
    const track = rear.getVideoTracks()[0];
    track.applyConstraints = () => new Promise(() => {});
    track.getCapabilities = () => ({ zoom: { min: 1, max: 4 } }) as MediaTrackCapabilities;
    track.getSettings = () => ({ facingMode: "environment", zoom: 1.25 }) as MediaTrackSettings;
    let presentFrame!: () => void;
    video.requestVideoFrameCallback = (callback) => {
      presentFrame = () => callback(performance.now(), {} as VideoFrameCallbackMetadata);
      return 1;
    };
    video.cancelVideoFrameCallback = vi.fn();
    media(vi.fn().mockResolvedValue(rear));
    render(true, true);
    await vi.advanceTimersByTimeAsync(0);
    expect(video.srcObject).toBe(rear);
    expect(render(true, true).ready).toBe(false);
    presentFrame();
    expect(render(true, true).ready).toBe(true);
    expect(cameraDiag.entries().at(-1)).toMatchObject({
      attempt: 1, preview: {
        firstFrameMs: expect.any(Number), stageWidth: 354, stageHeight: 684,
        videoWidth: 1280, videoHeight: 720, zoom: 1.25, zoomMin: 1, zoomMax: 4,
      },
    });
  });

  it("waits for playable frame data when video frame callbacks are unavailable", async () => {
    video.readyState = 1;
    media(vi.fn().mockResolvedValue(stream("back", "environment")));
    render(true, true);
    await vi.advanceTimersByTimeAsync(0);
    expect(render(true, true).ready).toBe(false);
    video.readyState = 2;
    video.dispatchEvent(new Event("playing"));
    expect(render(true, true).ready).toBe(true);
  });

  it("releases the stream when playback is rejected", async () => {
    const rear = stream("back", "environment");
    video.play = async () => { throw new DOMException("rejected", "NotAllowedError"); };
    media(vi.fn().mockResolvedValue(rear));
    render(true, true);
    const result = await settle(true);
    expect(result.ready).toBe(false);
    expect(result.error).not.toBeNull();
    expect(video.srcObject).toBeNull();
    expect(rear.getTracks()[0].stop).toHaveBeenCalledOnce();
  });

  it("shows the preview when autofocus settings throw synchronously", async () => {
    const rear = stream("back", "environment");
    rear.getVideoTracks()[0].applyConstraints = () => { throw new Error("unsupported"); };
    media(vi.fn().mockResolvedValue(rear));
    render(true, true);
    expect((await settle(true)).ready).toBe(true);
    expect(video.srcObject).toBe(rear);
  });

  it("releases the stream when playback produces no frames", async () => {
    const rear = stream("back", "environment");
    video.requestVideoFrameCallback = () => 2;
    video.cancelVideoFrameCallback = vi.fn();
    media(vi.fn().mockResolvedValue(rear));
    render(true, true);
    const result = await settle(true);
    expect(result.ready).toBe(false);
    expect(result.error).not.toBeNull();
    expect(video.srcObject).toBeNull();
    expect(video.cancelVideoFrameCallback).toHaveBeenCalledWith(2);
  });

  it("cancels the frame wait when the app goes into the background", async () => {
    const rear = stream("back", "environment");
    let presentFrame!: () => void;
    video.requestVideoFrameCallback = (callback) => {
      presentFrame = () => callback(performance.now(), {} as VideoFrameCallbackMetadata);
      return 8;
    };
    video.cancelVideoFrameCallback = vi.fn();
    media(vi.fn().mockResolvedValue(rear));
    render(true, true);
    await vi.advanceTimersByTimeAsync(0);
    Object.assign(document, { hidden: true });
    document.dispatchEvent(new Event("visibilitychange"));
    presentFrame();
    expect(render(true, true).ready).toBe(false);
    expect(video.cancelVideoFrameCallback).toHaveBeenCalledWith(8);
    expect(video.srcObject).toBeNull();
    expect(rear.getTracks()[0].stop).toHaveBeenCalledOnce();
  });

  it("disables capture immediately when switching away from a ready camera", async () => {
    const rear = stream("back", "environment");
    const front = stream("front", "user");
    media(vi.fn().mockResolvedValueOnce(rear).mockResolvedValueOnce(front));
    render(true, true);
    const result = await settle(true);
    expect(result.ready).toBe(true);
    result.switchCamera();
    const switching = render(true, true);
    expect(switching.facing).toBe("user");
    expect(switching.ready).toBe(false);
  });
});
