import React, { useEffect } from "react";
import { useForm } from "react-hook-form";

function BuyerForm({ addBuyer, updateBuyer, editingBuyer }) {
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    if (editingBuyer) {
      reset(editingBuyer); // prefill form when editing
    }
  }, [editingBuyer, reset]);

  const onSubmit = (data) => {
    if (editingBuyer) {
      updateBuyer({ ...data, id: editingBuyer.id });
    } else {
      addBuyer(data);
    }
    reset(); // clear form
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label>Name:</label>
      <input {...register("name", { required: true })} />

      <label>Email:</label>
      <input type="email" {...register("email", { required: true })} />

      <label>Phone:</label>
      <input {...register("phone", { required: true })} />

      <button type="submit">
        {editingBuyer ? "Update Buyer" : "Add Buyer"}
      </button>
    </form>
  );
}

export default BuyerForm;
