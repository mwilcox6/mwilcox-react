
import styles from './TodoControls.module.css';

function FilterInput({ filterTerm, onFilterChange }) {
  return (
    <div className={styles.controlField}>
      <label htmlFor="filterInput">Search todos:</label>
      <input
        id="filterInput"
        type="text"
        value={filterTerm}
        onChange={function (event) {
          onFilterChange(event.target.value);
        }}
        placeholder="Search by title..."
      />
    </div>
  );
}

export default FilterInput;
