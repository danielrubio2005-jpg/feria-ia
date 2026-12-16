"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { browserSupabase } from "@/lib/supabase-browser";
import type { LiveState } from "@/lib/types";

export type ConnStatus = "connecting" | "live" | "polling" | "offline";

/* eslint-disable @typescript-eslint/no-explicit-any */
const mapRow = (r: any): LiveState => ({ slideId: r.slide_id, locked: r.locked, showQr: r.show_qr, updatedAt: r.updated_at });

/**
 * Estado de la presentación en directo.
 * Tiempo real con Supabase (postgres_changes) + sondeo de respaldo,
 * así sobrevive a microcortes de Wi-Fi y a redes que bloquean WebSockets.
 */
export function useLive() {
  const [live, setLive] = useState<LiveState | null>(null);
  const [conn, setConn] = useState<ConnStatus>("connecting");
  const subscribed = useRef(false);
  const latest = useRef<string>("");

  const accept = useCallback((s: LiveState) => {
    if (!s?.updatedAt) return;
    if (latest.current && s.updatedAt < latest.current) return; // ignora estados viejos
    latest.current = s.updatedAt;
    setLive(s);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/live", { cache: "no-store" });
      const data = await res.json();
      if (data?.ok) {
        accept(data.live);
        if (!subscribed.current) setConn("polling");
      }
    } catch {
      if (!navigator.onLine) setConn("offline");
    }
  }, [accept]);

  useEffect(() => {
    refresh();
    const sb = browserSupabase();
    let channel: RealtimeChannel | null = null;
    if (sb) {
      channel = sb
        .channel("live-state")
        .on("postgres_changes", { event: "*", schema: "public", table: "live_state" }, (payload) => {
          if (payload.new && "slide_id" in payload.new) accept(mapRow(payload.new));
        })
        .subscribe((status) => {
          if (status === "SUBSCRIBED") {
            subscribed.current = true;
            setConn("live");
            refresh(); // por si cambió algo mientras conectaba
          } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
            subscribed.current = false;
            setConn(navigator.onLine ? "polling" : "offline");
          }
        });
    }
    // Sondeo de respaldo: cada 1,5 s si el tiempo real no conecta; cada 6 s si funciona
    let timer: ReturnType<typeof setTimeout>;
    const loop = () => {
      timer = setTimeout(async () => {
        await refresh();
        loop();
      }, subscribed.current ? 6000 : 1500);
    };
    loop();
    const onOnline = () => {
      setConn(subscribed.current ? "live" : "polling");
      refresh();
    };
    const onOffline = () => setConn("offline");
    const onVisible = () => document.visibilityState === "visible" && refresh();
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      document.removeEventListener("visibilitychange", onVisible);
      if (channel && sb) sb.removeChannel(channel);
    };
  }, [accept, refresh]);

  return { live, conn, refresh, accept };
}

/**
 * Presencia: cuántos alumnos hay conectados.
 * Usa Realtime Presence y, siempre, latidos al servidor como respaldo
 * (por si la red o el proyecto bloquean el tiempo real). Se muestra el mayor.
 */
export function usePresence(role: "student" | "presenter" | "projector", clientId: string, enabled = true) {
  const [rtCount, setRtCount] = useState(0);
  const [hbCount, setHbCount] = useState(0);

  useEffect(() => {
    if (!enabled || !clientId) return;
    const sb = browserSupabase();
    if (!sb) return;
    const channel = sb.channel("stand-room", { config: { presence: { key: clientId } } });
    const recount = () => {
      const state = channel.presenceState<{ role: string }>();
      let n = 0;
      for (const key of Object.keys(state)) if (state[key]?.some((p) => p.role === "student")) n++;
      setRtCount(n);
    };
    channel
      .on("presence", { event: "sync" }, recount)
      .on("presence", { event: "join" }, recount)
      .on("presence", { event: "leave" }, recount)
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") await channel.track({ role, at: Date.now() });
      });
    return () => {
      sb.removeChannel(channel);
    };
  }, [role, clientId, enabled]);

  useEffect(() => {
    if (!enabled || !clientId) return;
    const beat = () =>
      fetch("/api/live/heartbeat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ clientId, role }),
      }).catch(() => {});
    beat();
    const a = setInterval(beat, 20000);
    let b: ReturnType<typeof setInterval> | undefined;
    if (role === "presenter") {
      const count = () =>
        fetch("/api/live/heartbeat", { cache: "no-store" })
          .then((r) => r.json())
          .then((d) => typeof d?.count === "number" && setHbCount(d.count))
          .catch(() => {});
      count();
      b = setInterval(count, 5000);
    }
    return () => {
      clearInterval(a);
      if (b) clearInterval(b);
    };
  }, [role, clientId, enabled]);

  return Math.max(rtCount, hbCount);
}
