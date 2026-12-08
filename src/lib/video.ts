import "server-only";
import { serverEnv } from "@/lib/server/env";

export interface VideoRoom {
  roomName: string;
  roomUrl: string | null;
  provider: string;
}

export interface VideoProvider {
  name: string;
  isConfigured(): boolean;
  createRoom(roomName: string, expiresAt?: Date): Promise<VideoRoom>;
  createMeetingToken(roomName: string, userName: string, isOwner: boolean): Promise<string | null>;
  deleteRoom(roomName: string): Promise<void>;
}

async function dailyRequest<T>(path: string, body?: Record<string, unknown>): Promise<T> {
  const response = await fetch(`https://api.daily.co/v1${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${serverEnv.videoApiKey}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
    info?: string;
  } & T;
  if (!response.ok) {
    throw new Error(data.info ?? data.error ?? `Daily request failed (${response.status}).`);
  }
  return data;
}

const dailyProvider: VideoProvider = {
  name: "daily",

  isConfigured() {
    return Boolean(serverEnv.videoApiKey && serverEnv.videoDomain);
  },

  async createRoom(roomName, expiresAt) {
    const exp = Math.floor((expiresAt ?? new Date(Date.now() + 60 * 60 * 1000)).getTime() / 1000);
    const data = await dailyRequest<{ url: string; name: string }>("/rooms", {
      name: roomName,
      privacy: "private",
      properties: {
        exp,
        eject_at_room_exp: true,
        enable_chat: true,
        enable_screenshare: true,
        enable_knocking: true,
        start_video_off: false,
        start_audio_off: false,
        max_participants: 2,
      },
    });
    return { roomName: data.name ?? roomName, roomUrl: data.url, provider: "daily" };
  },

  async createMeetingToken(roomName, userName, isOwner) {
    const exp = Math.floor((Date.now() + 45 * 60 * 1000) / 1000);
    const data = await dailyRequest<{ token: string }>("/meeting-tokens", {
      properties: {
        room_name: roomName,
        user_name: userName,
        is_owner: isOwner,
        exp,
        enable_screenshare: true,
      },
    });
    return data.token ?? null;
  },

  async deleteRoom(roomName) {
    await fetch(`https://api.daily.co/v1/rooms/${encodeURIComponent(roomName)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${serverEnv.videoApiKey}` },
      cache: "no-store",
    }).catch((error) => console.error("[video] failed to delete room", error));
  },
};

const mockProvider: VideoProvider = {
  name: "mock",
  isConfigured: () => true,
  async createRoom(roomName) {
    return { roomName, roomUrl: null, provider: "mock" };
  },
  async createMeetingToken() {
    return null;
  },
  async deleteRoom() {
    // Nothing to clean up in mock mode.
  },
};

export function getVideoProvider(): VideoProvider {
  if (serverEnv.videoProvider === "daily" && dailyProvider.isConfigured()) return dailyProvider;
  return mockProvider;
}

export function isVideoConfigured() {
  return getVideoProvider().isConfigured() && getVideoProvider().name !== "mock";
}

export function videoRoomName(matchId: string) {
  return `ahs-${matchId.replace(/-/g, "").slice(0, 24)}-${Date.now().toString(36)}`;
}

/**
 * Rebuild a joinable room URL for a stored `room_name`. The provider SDK stores
 * only the room name in the database, so the URL is derived from the configured
 * Daily domain. Returns null when no video provider is configured.
 */
export function videoRoomUrl(roomName: string | null | undefined): string | null {
  if (!roomName || !isVideoConfigured() || !serverEnv.videoDomain) return null;
  return `https://${serverEnv.videoDomain}/${roomName}`;
}
