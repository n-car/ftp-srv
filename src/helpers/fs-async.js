// Re-implementazione senza Bluebird: Node >=20 espone fs.promises
const fs = require('fs');
const { promisify } = require('util');

// Alcuni metodi hanno già versione promise nativa (fs.promises). Uso quella se presente.
const methods = ['stat','readdir','access','unlink','rmdir','mkdir','rename','chmod'];

module.exports = methods.reduce((acc, m) => {
  if (fs.promises && typeof fs.promises[m] === 'function') acc[m] = fs.promises[m].bind(fs.promises);
  else acc[m] = promisify(fs[m]);
  return acc;
}, {});
