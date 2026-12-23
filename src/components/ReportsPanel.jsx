const STATUS = { 1: "Pending", 2: "Confirmed", 3: "Cancelled" };

const toCell = (value) => {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`; // blocks Excel formulas
  return `"${text.replace(/"/g, '""')}"`;
};

export default function ReportsPanel({ stats, appointments }) {
  const total = stats?.totalProperties || 0;
  const rented = stats?.rentedProperties || 0;
  const rate = total ? Math.round((rented / total) * 100) : 0;

  const downloadCsv = () => {
    const header = ["Client", "Email", "Property", "Date", "Time", "Status"];
    const rows = appointments.map((a) => [
      a.clientName, a.clientEmail, a.propertyTitle,
      a.preferredDate, a.timeSlot, STATUS[a.status] || a.status,
    ]);
    const csv = [header, ...rows].map((r) => r.map(toCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "appointments.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="card shadow-sm p-3 my-3">
      <h3 className="h5 text-dark">Occupancy: {rate}% rented</h3>
      <progress className="w-100 mb-3" value={rented} max={total || 1} />
      <button type="button" className="btn btn-primary align-self-start"
        onClick={downloadCsv} disabled={appointments.length === 0}>
        Download appointments (CSV)
      </button>
    </section>
  );
}