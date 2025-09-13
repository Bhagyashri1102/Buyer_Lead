import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getBuyer, updateBuyer, getHistoryForBuyer } from "../lib/db";
import BuyerForm from "../components/BuyerForm";

export default function BuyerView(){
  const { id } = useParams();
  const nav = useNavigate();
  const b = getBuyer(id);
  const [editing, setEditing] = useState(false);
  const [history] = useState(getHistoryForBuyer(id, 5));

  if (!b) return <div>Not found</div>;

  async function onSubmit(vals){
    const res = updateBuyer(id, vals, vals.updatedAt || b.updatedAt);
    if (res?.error) {
      if (res.error === "stale") {
        alert("Record changed by someone else — please refresh.");
        nav("/buyers");
      } else alert(JSON.stringify(res.error));
    } else {
      alert("Saved");
      setEditing(false);
    }
  }

  return (
    <div>
      <h2>Buyer: {b.fullName}</h2>
      {!editing && (
        <div>
          <div><strong>Phone:</strong> {b.phone}</div>
          <div><strong>Email:</strong> {b.email}</div>
          <div><strong>City:</strong> {b.city}</div>
          <div><strong>Property:</strong> {b.propertyType} {b.bhk ? `(${b.bhk})` : ""}</div>
          <div><strong>Budget:</strong> {b.budgetMin ?? ""}{b.budgetMin && b.budgetMax ? " - " : ""}{b.budgetMax ?? ""}</div>
          <div><strong>Timeline:</strong> {b.timeline}</div>
          <div><strong>Source:</strong> {b.source}</div>
          <div><strong>Notes:</strong> {b.notes}</div>
          <div><strong>Tags:</strong> {(b.tags||[]).join(", ")}</div>
          <div><strong>Status:</strong> {b.status}</div>
          <div><strong>UpdatedAt:</strong> {new Date(b.updatedAt).toLocaleString()}</div>
          <button onClick={()=> setEditing(true)}>Edit</button>
        </div>
      )}

      {editing && (
        <BuyerForm defaultValues={{ ...b }} onSubmit={onSubmit} submitLabel="Save" />
      )}

      <h3>History (last 5)</h3>
      <ul>
        {history.map(h=> (
          <li key={h.id}>
            <div>{new Date(h.changedAt).toLocaleString()} by {h.changedBy}</div>
            <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(h.diff, null, 2)}</pre>
          </li>
        ))}
      </ul>
    </div>
  );
}
