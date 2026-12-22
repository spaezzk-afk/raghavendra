import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { useApi, useHalls } from "@/lib/api";

const BLANK = { name: "", type: "", capacity: "", area: "", image: "", description: "" };

function HallForm({ initial, onSave, onCancel }) {
  const [f, setF] = useState(initial);
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="hall-form booking-grid" data-testid="hall-form">
      <label>Hall name<input value={f.name} onChange={up("name")} data-testid="hall-name-input" /></label>
      <label>Tagline<input value={f.type} onChange={up("type")} data-testid="hall-type-input" /></label>
      <label>Capacity (guests)<input type="number" value={f.capacity} onChange={up("capacity")} data-testid="hall-capacity-input" /></label>
      <label>Area<input value={f.area} onChange={up("area")} placeholder="e.g. 2,000 sq ft" data-testid="hall-area-input" /></label>
      <label className="full">Photo URL<input value={f.image} onChange={up("image")} placeholder="https://…" data-testid="hall-image-input" /></label>
      <div className="full form-actions"><button className="terracotta-button" onClick={() => onSave({ ...f, capacity: Number(f.capacity) })} data-testid="hall-save-button">Save hall</button><button className="under-link" onClick={onCancel} data-testid="hall-cancel-button">Cancel</button></div>
    </div>
  );
}

export function AdminHalls() {
  const api = useApi();
  const { halls, reload } = useHalls();
  const [editing, setEditing] = useState(null);
  const save = async (data) => {
    const { id, ...body } = data;
    try {
      await api(id ? `/halls/${id}` : "/halls", { method: id ? "PUT" : "POST", body: { name: body.name, type: body.type, capacity: body.capacity, area: body.area, image: body.image, description: body.description || "" } });
      toast.success("Hall saved"); setEditing(null); reload();
    } catch (e) { toast.error(e.message); }
  };
  const remove = async (h) => {
    if (!window.confirm(`Remove ${h.name} from the website?`)) return;
    try { await api(`/halls/${h.id}`, { method: "DELETE" }); toast.success("Hall removed"); reload(); } catch (e) { toast.error(e.message); }
  };
  return (
    <div data-testid="admin-halls">
      {editing ? <HallForm initial={editing} onSave={save} onCancel={() => setEditing(null)} /> : <button className="terracotta-button" onClick={() => setEditing(BLANK)} data-testid="add-hall-button">Add a hall <Plus size={16} /></button>}
      <div className="admin-hall-list">{halls.map((h) => (
        <div className="admin-hall" key={h.id} data-testid={`admin-hall-${h.id}`}>
          {h.image ? <img src={h.image} alt={h.name} /> : <div className="img-placeholder" />}
          <div><h3>{h.name}</h3><p>{h.type} · {h.capacity} guests · {h.area}</p></div>
          <div className="row-actions"><button className="mini-btn" onClick={() => setEditing({ ...BLANK, ...h })} data-testid={`edit-hall-${h.id}`}>Edit</button><button className="mini-btn" onClick={() => remove(h)} data-testid={`remove-hall-${h.id}`}>Remove</button></div>
        </div>
      ))}</div>
    </div>
  );
}
