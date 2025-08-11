exports.validateFields = (body, fields) => {
  for (const field of fields) {
    if (!body[field]) {
      return `${
        field.charAt(0).toUpperCase() + field.slice(1)
      } field is required`;
    }
  }
  return null; // All fields are present
};
