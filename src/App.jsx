import React, { useState } from "react";
import BuyerForm from "./components/BuyerForm";
import BuyerList from "./pages/BuyersList";

function App() {
  const [buyers, setBuyers] = useState([]);
  const [editingBuyer, setEditingBuyer] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const addBuyer = (buyer) => {
    setBuyers([...buyers, { ...buyer, id: Date.now() }]);
  };

  const updateBuyer = (updatedBuyer) => {
    setBuyers(buyers.map((b) => (b.id === updatedBuyer.id ? updatedBuyer : b)));
    setEditingBuyer(null);
  };

  const deleteBuyer = (id) => {
    setBuyers(buyers.filter((b) => b.id !== id));
  };

  // CSV Export
  const exportCSV = () => {
    const csvRows = [
      ["Name", "Email", "Phone"],
      ...buyers.map((b) => [b.name, b.email, b.phone]),
    ];
    const csvContent = csvRows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "buyers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // CSV Import
  const importCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const lines = text.split("\n").slice(1); // skip header
      const imported = lines
        .map((line) => {
          const [name, email, phone] = line.split(",");
          if (!name || !email || !phone) return null;
          return { id: Date.now() + Math.random(), name, email, phone };
        })
        .filter(Boolean);
      setBuyers([...buyers, ...imported]);
    };
    reader.readAsText(file);
  };

  const filteredBuyers = buyers.filter((b) =>
    b.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container">
      <h1>Buyer Leads</h1>

      <BuyerForm
        addBuyer={addBuyer}
        updateBuyer={updateBuyer}
        editingBuyer={editingBuyer}
      />

      {/* 🔍 Search */}
      <input
        type="text"
        placeholder="Search buyers..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {/* 📤 Export + 📥 Import */}
      <div className="actions">
        <button onClick={exportCSV}>Export CSV</button>
        <input type="file" accept=".csv" onChange={importCSV} />
      </div>

      <BuyerList
        buyers={filteredBuyers}
        onEdit={setEditingBuyer}
        onDelete={deleteBuyer}
      />
    </div>
  );
}

export default App;
