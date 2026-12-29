export const toArray = (val, nestedKey) => {
  if (Array.isArray(val)) return val;
  if (nestedKey && Array.isArray(val?.[nestedKey])) return val[nestedKey];
  if (Array.isArray(val?.data)) return val.data;
  if (nestedKey && Array.isArray(val?.data?.[nestedKey])) {
    return val.data[nestedKey];
  }
  return [];
};
