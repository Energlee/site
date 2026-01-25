"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

export default function ChatPanel({
  orgSub,
  projectId,
  title = "Chat",
}: {
  orgSub?: string;
  projectId?: number;
  title?: string;
}) {
  const [rooms, setRooms] = useState<
    Array<{ id: number; title: string; projectId?: number | null; orgSub?: string | null }>
  >([]);
  const [activeRoom, setActiveRoom] = useState<number | null>(null);
  const [messages, setMessages] = useState<Array<{ id: number; body: string; userSub: string }>>(
    []
  );
  const [text, setText] = useState("");
  const aliasMap = useMemo(() => {
    const adjectives = [
      "Amber",
      "Arbor",
      "Brisk",
      "Cedar",
      "Cloud",
      "Copper",
      "Dune",
      "Echo",
      "Fern",
      "Flint",
      "Grove",
      "Harbor",
      "Ivy",
      "Juniper",
      "Linen",
      "Maple",
      "Moss",
      "Nova",
      "Ochre",
      "Pine",
      "Quartz",
      "River",
      "Sage",
      "Stone",
      "Tide",
      "Umber",
      "Vale",
      "Willow",
      "Wren",
      "Zephyr",
    ];
    const nouns = [
      "Badger",
      "Bison",
      "Canyon",
      "Cardinal",
      "Comet",
      "Coyote",
      "Cypress",
      "Dahlia",
      "Falcon",
      "Fox",
      "Harrier",
      "Heron",
      "Lynx",
      "Marlin",
      "Meadow",
      "Orchid",
      "Otter",
      "Plover",
      "Quail",
      "Raven",
      "Ridge",
      "Sparrow",
      "Summit",
      "Tern",
      "Vesper",
      "Wolf",
      "Yarrow",
      "Zinnia",
    ];

    const hashString = (value: string) => {
      let hash = 0;
      for (let i = 0; i < value.length; i += 1) {
        hash = (hash << 5) - hash + value.charCodeAt(i);
        hash |= 0;
      }
      return Math.abs(hash);
    };

    const makeAlias = (seed: string, salt: number) => {
      const hash = hashString(`${seed}:${salt}`);
      const adjective = adjectives[hash % adjectives.length];
      const noun = nouns[(Math.floor(hash / adjectives.length) % nouns.length)];
      return `Anonymous ${adjective} ${noun}`;
    };

    const users = Array.from(new Set(messages.map((m) => m.userSub)));
    const used = new Set<string>();
    const map = new Map<string, string>();

    users.forEach((user, index) => {
      let alias = "";
      let salt = 0;
      while (salt < 200) {
        alias = makeAlias(user, salt);
        if (!used.has(alias)) break;
        salt += 1;
      }
      if (used.has(alias)) {
        alias = `Anonymous ${index + 1}`;
      }
      used.add(alias);
      map.set(user, alias);
    });

    return map;
  }, [messages]);

  const loadRooms = useCallback(async () => {
    const params = new URLSearchParams();
    if (projectId) params.set("projectId", String(projectId));
    if (orgSub) params.set("orgSub", orgSub);
    const res = await fetch(`/api/chats?${params.toString()}`);
    if (res.ok) {
      const data = (await res.json()) as { rooms?: Array<{ id: number; title: string }> };
      setRooms(data.rooms || []);
      if (!activeRoom && data.rooms?.length) setActiveRoom(data.rooms[0].id);
    }
  }, [projectId, orgSub, activeRoom]);

  const loadMessages = useCallback(async (roomId: number) => {
    const res = await fetch(`/api/chats/${roomId}/messages`);
    if (res.ok) {
      const data = (await res.json()) as {
        messages?: Array<{ id: number; body: string; userSub: string }>;
      };
      setMessages(data.messages || []);
    }
  }, []);

  const ensureRoom = useCallback(async () => {
    if (rooms.length > 0) return;
    await fetch("/api/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: projectId ? "Project chat" : "Org chat",
        projectId,
        orgSub,
      }),
    });
    await loadRooms();
  }, [rooms.length, projectId, orgSub, loadRooms]);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  useEffect(() => {
    if (!rooms.length && (projectId || orgSub)) {
      ensureRoom();
    }
  }, [rooms.length, projectId, orgSub, ensureRoom]);

  useEffect(() => {
    if (activeRoom) loadMessages(activeRoom);
  }, [activeRoom, loadMessages]);

  const send = async () => {
    if (!activeRoom || !text.trim()) return;
    await fetch(`/api/chats/${activeRoom}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text }),
    });
    setText("");
    await loadMessages(activeRoom);
  };

  return (
    <div className="info-card">
      <h2 className="card-title">{title}</h2>
      {rooms.length > 1 ? (
        <div className="pill-row" style={{ marginBottom: "0.8rem" }}>
          {rooms.map((room) => (
            <button
              key={room.id}
              className={`status-pill ${room.id === activeRoom ? "active-pill" : ""}`}
              onClick={() => setActiveRoom(room.id)}
            >
              {room.title}
            </button>
          ))}
        </div>
      ) : null}
      <div className="map-canvas" style={{ minHeight: 200, padding: "1rem", overflowY: "auto" }}>
        {messages.map((m) => (
          <div key={m.id} className="body-text" style={{ marginBottom: "0.6rem" }}>
            <strong>{aliasMap.get(m.userSub) ?? "Anonymous"}</strong>: {m.body}
          </div>
        ))}
      </div>
      <div className="field-full" style={{ display: "flex", gap: "0.6rem", marginTop: "0.8rem" }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message"
        />
        <button className="button primary" type="button" onClick={send}>
          Send
        </button>
      </div>
    </div>
  );
}
