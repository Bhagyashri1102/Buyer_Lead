import React from "react";

function BuyerTable({ buyers, onEdit }) {
  return (
    <table border="1" cellPadding="5">
      <thead>
        <tr>
          <th>Name</th>
          <th>Phone</th>
          <th>City</th>
          <th>Property</th>
          <th>Budget</th>
          <th>Timeline</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {buyers.map((b, i) => (
          <tr key={i}>
            <td>{b.fullName}</td>
            <td>{b.phone}</td>
            <td>{b.city}</td>
            <td>{b.propertyType}</td>
            <td>
              {b.budgetMin || ""} - {b.budgetMax || ""}
            </td>
            <td>{b.timeline}</td>
            <td>{b.status}</td>
            <td>
              <button onClick={() => onEdit(i)}>Edit</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default BuyerTable;
