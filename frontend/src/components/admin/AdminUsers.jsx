import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useApi } from "@/lib/api";

export function AdminUsers() {
  const api = useApi();
  const [data, setData] = useState({ roles: [], users: [] });
  const load = useCallback(() => { api("/users").then((d) => setData({ roles: d?.roles ?? [], users: d?.users ?? [] })).catch(() => {}); }, [api]);
  useEffect(() => { load(); return undefined; }, [load]);
  const change = async (u, role) => {
    try { await api(`/users/${u.user_id}/role`, { method: "PATCH", body: { role } }); toast.success("Role updated"); load(); } catch (e) { toast.error(e.message); }
  };
  return (
    <div className="user-table" data-testid="admin-users">
      {data.users.map((u) => (
        <div className="user-row" key={u.user_id} data-testid={`user-row-${u.user_id}`}>
          <div><b>{u.name || "—"}</b><span>{u.email}</span></div>
          <select value={u.role} onChange={(e) => change(u, e.target.value)} data-testid={`user-role-${u.user_id}`}>{data.roles.map((r) => <option key={r}>{r}</option>)}</select>
        </div>
      ))}
    </div>
  );
}
