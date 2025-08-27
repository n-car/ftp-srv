const {Socket} = require('net');
const tls = require('tls');
const ip = require('../helpers/ip-wrapper');
const Connector = require('./base');
const {SocketError} = require('../errors');

class Active extends Connector {
  constructor(connection) {
    super(connection);
    this.type = 'active';
  }

  waitForConnection({timeout = 5000, delay = 250} = {}) {
    return new Promise((resolve, reject) => {
      const started = Date.now();
      const poll = () => {
        if (this.dataSocket && this.dataSocket.connected) return resolve(this.dataSocket);
        if (Date.now() - started >= timeout) return reject(new Error('Active data connection timeout'));
        setTimeout(poll, delay);
      };
      poll();
    });
  }

  setupConnection(host, port, family = 4) {
  if (this.dataSocket) this.dataSocket.destroy();
  return Promise.resolve()
    .then(() => {
      if (!ip.isEqual(this.connection.commandSocket.remoteAddress, host)) {
        throw new SocketError('The given address is not yours', 500);
      }

      this.dataSocket = new Socket();
      this.dataSocket.on('error', (err) => this.server && this.server.emit('client-error', {connection: this.connection, context: 'dataSocket', error: err}));
      this.dataSocket.connect({host, port, family}, () => {
        this.dataSocket.pause();

        if (this.connection.secure) {
          const secureContext = tls.createSecureContext(this.server.options.tls);
          const secureSocket = new tls.TLSSocket(this.dataSocket, {
            isServer: true,
            secureContext
          });
          this.dataSocket = secureSocket;
        }
        this.dataSocket.connected = true;
  });
    });
  }
}
module.exports = Active;
