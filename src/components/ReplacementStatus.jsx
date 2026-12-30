import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';

const STEPS = ['APPROVED', 'PICKED_UP', 'SHIPPED', 'DELIVERED'];
const LABELS = ['Approved', 'Picked up', 'Shipped', 'Delivered'];

export default function ReplacementStatus({ orderId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const url = `/api/customer/orders/${orderId}/replacement`;
  const load = useCallback(() => api.get(url).then((r) => setData(r.data))
    .catch(() => setError('Could not load replacement status')), [url]);
  useEffect(() => { load(); }, [load]);

  if (error) return <p>{error}</p>;
  if (!data) return null;
  if (data.request_status === 'Rejected') return <p>Replacement rejected: {data.rejection_reason}</p>;
  if (!data.status) return <p>Replacement requested. Waiting for the seller.</p>;
  const at = STEPS.indexOf(data.status);
  return (
    <div>
      <p>{LABELS.map((l, i) => (i <= at ? `✅ ${l}` : `○ ${l}`)).join('  →  ')}</p>
      {data.forward_awb && <p>Tracking number: {data.forward_awb}</p>}
      {data.status === 'SHIPPED' && (
        <button onClick={() => api.put(`${url}/received`).then(load)
          .catch(() => setError('Could not confirm delivery'))}>I received the new item</button>
      )}
    </div>
  );
}
