import { useField } from "formik";
import { MenuItem, TextField } from "@mui/material";

const SelectInput = ({
  text,
  name,
  options = [],
  required = false,
  disabled = false,
  helperTextOverride,
  placeholder = "Select an option",
}) => {
  const [field, meta] = useField(name);
  const showError = meta.touched && Boolean(meta.error);

  return (
    <TextField
      {...field}
      select
      label={text}
      required={required}
      disabled={disabled}
      fullWidth
      margin="normal"
      value={field.value ?? ""}
      error={showError}
      helperText={showError ? meta.error : helperTextOverride}
    >
      <MenuItem value="">
        <em>{placeholder}</em>
      </MenuItem>
      {options.map((option, index) => (
        <MenuItem key={option.value ?? index} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
};

export default SelectInput;
