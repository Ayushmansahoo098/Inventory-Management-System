export default function FormField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  placeholder = '',
  error = '',
  options = [],
  disabled = false,
  rows = 4,
  helperText = ''
}) {
  const control =
    type === 'textarea' ? (
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        className={`field__input field__input--textarea ${error ? 'field__input--error' : ''}`}
      />
    ) : type === 'select' ? (
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`field__input ${error ? 'field__input--error' : ''}`}
      >
        <option value="">{placeholder || `Select ${label?.toLowerCase() || 'an option'}`}</option>
        {options.map((option) => (
          <option key={String(option.value)} value={String(option.value)}>
            {option.label}
          </option>
        ))}
      </select>
    ) : (
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`field__input ${error ? 'field__input--error' : ''}`}
      />
    );

  return (
    <label className="field" htmlFor={name}>
      {label && <span className="field__label">{label}</span>}
      {control}
      {helperText && <small className="field__helper">{helperText}</small>}
      {error && <span className="field__error">{error}</span>}
    </label>
  );
}

