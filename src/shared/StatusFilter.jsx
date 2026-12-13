
import { useSearchParams } from 'react-router';
import styles from './TodoControls.module.css';

function StatusFilter() {
  const [searchParams, setSearchParams] = useSearchParams();

  const currentStatus = searchParams.get('status') || 'all';

  function handleStatusChange(event) {
    const newStatus = event.target.value;
    const params = new URLSearchParams(searchParams);

    if (newStatus === 'all') {
      params.delete('status');
    } else {
      params.set('status', newStatus);
    }

    params.set('page', '0');
    setSearchParams(params);
  }

  return (
    <div className={styles.controlField}>
      <label htmlFor="status-filter">Filter todos:</label>
      <select
        id="status-filter"
        value={currentStatus}
        onChange={handleStatusChange}
      >
        <option value="all">All</option>
        <option value="active">Active</option>
        <option value="completed">Completed</option>
      </select>
    </div>
  );
}

export default StatusFilter;
