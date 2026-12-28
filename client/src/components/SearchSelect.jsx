import { useField } from "formik";
import { Autocomplete, TextField } from "@mui/material";

const SearchSelect = ({
  text,
  name,
  options = [],
  required = false,
  placeholder = "Search and select...",
}) => {
  const [field, meta, helpers] = useField(name);

  const selectedOption =
    options.find((opt) => opt.value === field.value) || null;

  return (
    <Autocomplete
      options={options}
      value={selectedOption}
      getOptionLabel={(option) => option?.label || ""}
      isOptionEqualToValue={(option, val) => option.value === val?.value}
      onChange={(_, newValue) => {
        helpers.setValue(newValue ? newValue.value : "");
      }}
      onBlur={() => helpers.setTouched(true)}
      renderInput={(params) => (
        <TextField
          {...params}
          label={text}
          placeholder={placeholder}
          required={required}
          fullWidth
          margin="normal"
          error={meta.touched && Boolean(meta.error)}
          helperText={meta.touched && meta.error}
        />
      )}
    />
  );
};

export default SearchSelect;
