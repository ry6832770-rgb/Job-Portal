import { getStatusBadgeClass } from '../utils/formatters';

export default function StatusBadge({ status }) {
  const label = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(
        status
      )}`}
    >
      {label}
    </span>
  );
}
