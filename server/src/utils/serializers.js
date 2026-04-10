export const sanitizeUser = (user) => {
  const data = user.toObject ? user.toObject({ virtuals: true }) : { ...user };
  delete data.password;
  return data;
};

export const serializeDocument = (document) =>
  document?.toObject ? document.toObject({ virtuals: true }) : document;

