function TextInputWithLabel({

    elementId,
    ref,
    onChange,
    labelText,
    value,
    name,
    placeholder,
    required,
    maxLength = 200,
}) 

{
  return (
      <>
      <label htmlFor={elementId}>{labelText}</label>
      <input
        type="text"
        id={elementId}
        ref={ref}
        name={name}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        value={value}
        onChange={onChange}
      />
    </>
  );
}

export default TextInputWithLabel;