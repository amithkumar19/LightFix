export function StatusBadge({ status }) {
  const map = {
    REPORTED: "bg-blue/10 text-blue",
    VERIFIED: "bg-indigo-100 text-indigo-700",
    ASSIGNED: "bg-amber-100 text-amber-800",
    IN_PROGRESS: "bg-orange-100 text-orange-800",
    RESOLUTION_SUBMITTED: "bg-purple-100 text-purple-800",
    RESOLVED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-700",
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${map[status] || "bg-gray-100 text-gray-700"}`}>{(status || "").replaceAll("_", " ")}</span>;
}
