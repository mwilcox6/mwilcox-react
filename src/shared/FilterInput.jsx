
function FilterInput({ filterTerm, onFilterChange }) {
  return (
    <div className="todo-control-field">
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
