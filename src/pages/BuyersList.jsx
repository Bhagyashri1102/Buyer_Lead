import React from "react";

function BuyerList({ buyers, onEdit, onDelete }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Name</th><th>Email</th><th>Phone</th><th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {buyers.map((buyer) => (
          <tr key={buyer.id}>
            <td>{buyer.name}</td>
            <td>{buyer.email}</td>
            <td>{buyer.phone}</td>
            <td>
              <button onClick={() => onEdit(buyer)}>Edit</button>
              <button className="danger" onClick={() => onDelete(buyer.id)}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default BuyerList;
