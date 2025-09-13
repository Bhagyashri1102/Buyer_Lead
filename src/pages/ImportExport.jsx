import React, { useState } from "react";
import Papa from "papaparse";
import { importCSVRows, listBuyers, exportCSV } from "../lib/db";
import { getCurrentUser } from "../lib/storage";

export default function ImportExport(){
  const [errors, setErrors] = useState([]);
  const [previewCount, setPreviewCount] = useState(0);

  function handleFile(e){
    const file = e.target.files[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data;
        if (rows.length > 200) return setErrors([{ row: "-", message: "Max 200 rows allowed" }]);
        // show preview count
        setPreviewCount(rows.length);
        // validate server-side using importCSVRows but we want to get row errors: importCSVRows returns rowErrors if any
        const res = importCSVRows(rows);
        if (res?.rowErrors) {
          setErrors(res.rowErrors);
        } else if (res?.error) {
          setErrors([{ row: "-", message: res.error }]);
        } else {
          alert(`${res.inserted} rows inserted`);
          setErrors([]);
        }
      }
    });
  }

  function handleExport() {
    // export current filtered list: here we just dump all buyers or you can pass filters
    const rows = listBuyers({ page:1, filters: {}, q: "" }).buyers;
    exportCSV(rows);
  }

  return (
    <div>
      <h2>Import / Export CSV</h2>

      <div>
        <label>CSV file (headers: fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status)</label>
        <input type="file" accept=".csv" onChange={handleFile} />
      </div>

      <div style={{ marginTop: 10 }}>
        <button onClick={handleExport}>Export current list</button>
        <div>Preview rows: {previewCount}</div>
      </div>

      {errors.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <h3>Row Errors</h3>
          <table border="1">
            <thead><tr><th>Row</th><th>Error</th></tr></thead>
            <tbody>
              {errors.map((err,i) => <tr key={i}><td>{err.row}</td><td>{err.message}</td></tr>)}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
