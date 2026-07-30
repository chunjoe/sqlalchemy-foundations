module.exports = function rawTextLoader(source) {
  const text = Buffer.isBuffer(source) ? source.toString("utf8") : source;
  return `export default ${JSON.stringify(text)};`;
};
