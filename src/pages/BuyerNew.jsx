import React from "react";
import { useNavigate } from "react-router-dom";
import BuyerForm from "../components/BuyerForm";
import { createBuyer } from "../lib/db";

export default function BuyerNew(){
  const nav = useNavigate();
  async function onSubmit(vals){
    const res = createBuyer(vals);
    if (res?.error) {
      alert(JSON.stringify(res.error));
    } else {
      alert("Created");
      nav("/buyers");
    }
  }
  return (
    <div>
      <h2>Create Buyer</h2>
      <BuyerForm onSubmit={onSubmit} submitLabel="Create" />
    </div>
  );
}
