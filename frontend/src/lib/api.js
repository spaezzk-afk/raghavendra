import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export async function publicGet(path) {
  const res = await fetch(`${BACKEND_URL}/api${path}`);
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

export function useApi() {
  const { getToken } = useAuth();
  return useCallback(async (path, { method = "GET", body } = {}) => {
    const token = await getToken();
    const res = await fetch(`${BACKEND_URL}/api${path}`, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail = Array.isArray(data?.detail) ? "Please check the highlighted details." : data?.detail;
      const err = new Error(detail || "Something went wrong. Please try again.");
      err.status = res.status;
      throw err;
    }
    return data;
  }, [getToken]);
}

export function useMe() {
  const { isSignedIn } = useAuth();
  const api = useApi();
  const [me, setMe] = useState(null);
  useEffect(() => {
    if (!isSignedIn) { setMe(null); return undefined; }
    let alive = true;
    api("/me").then((d) => { if (alive) setMe(d); }).catch(() => {});
    return () => { alive = false; };
  }, [isSignedIn, api]);
  return me;
}

export function useHalls() {
  const [halls, setHalls] = useState([]);
  const [status, setStatus] = useState("loading");
  const reload = useCallback(() => {
    publicGet("/halls")
      .then((d) => { setHalls(Array.isArray(d) ? d : []); setStatus("ready"); })
      .catch(() => setStatus("error"));
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return { halls, status, reload };
}

export const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
};
