import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';

const STEPS = ['APPROVED', 'PICKED_UP', 'SHIPPED', 'DELIVERED'];
const LABELS = ['Approved', 'Picked up', 'Shipped', 'Delivered'];

export default function ReplacementStatus({ orderId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const url = `/api/customer/orders/${orderId}/replacement`;
  const load = useCallback(() => api.get(url).then((r) => setData(r))
    .catch(() => setError('Could not load replacement status')), [url]);
  useEffect(() => { load(); }, [load]);

  if (error) return <p>{error}</p>;
  if (!data) return null;
  if (data.request_status === 'Rejected') {
    const appealIt = () => {
      const note = window.prompt('Why should admin review this?');
      if (note) api.post(`${url}/appeal`, { note }).then(load)
        .catch((e) => setError(e.response?.data?.message || 'Could not send appeal'));
    };
    return (
      <div>
        <p>Replacement rejected: {data.rejection_reason}</p>
        {!data.appeal_status && <button onClick={appealIt}>Appeal to admin (within 48 hours)</button>}
        {data.appeal_status === 'PENDING' && <p>Appeal is with admin.</p>}
        {data.appeal_status === 'UPHELD' && <p>Admin upheld the rejection.</p>}
      </div>
    );
  }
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