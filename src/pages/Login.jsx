import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { setCurrentUser, newId } from "../lib/storage";

export default function Login(){
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const nav = useNavigate();

  function handleSubmit(e){
    e.preventDefault();
    const user = { id: newId(), name: name || undefined, email: email || undefined };
    setCurrentUser(user);
    nav("/buyers");
  }

  return (
    <div>
      <h2>Demo Login</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Name <input value={name} onChange={e=>setName(e.target.value)} />
        </label>
        <br />
        <label>
          Email <input value={email} onChange={e=>setEmail(e.target.value)} />
        </label>
        <br />
        <button type="submit">Login</button>
      </form>
    </div>
  );
}
