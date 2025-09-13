import React from "react";
import BuyerForm from "../components/BuyerForm";

function NewBuyer({ addBuyer }) {
  return (
    <div>
      <h2>Create Buyer</h2>
      <BuyerForm onSubmit={addBuyer} />
    </div>
  );
}

export default NewBuyer;
