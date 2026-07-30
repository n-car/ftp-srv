const _ = require('lodash');
const errors = require('../errors');

const FORMATS = {
  ls,
  ep
};

module.exports = function (fileStat, format = 'ls') {
  if (typeof format === 'function') return format(fileStat);
  if (!Object.prototype.hasOwnProperty.call(FORMATS, format)) {
    throw new errors.FileSystemError('Bad file stat formatter');
  }
  return FORMATS[format](fileStat);
};

function ls(fileStat) {
  const now = new Date();
  const mtimeDate = new Date(fileStat.mtime);
  const monthsDiff = (now.getFullYear() - mtimeDate.getFullYear()) * 12 + (now.getMonth() - mtimeDate.getMonth());
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const mon = monthNames[mtimeDate.getUTCMonth()];
  const day = mtimeDate.getUTCDate();
  const hours = String(mtimeDate.getUTCHours()).padStart(2,'0');
  const mins = String(mtimeDate.getUTCMinutes()).padStart(2,'0');
  const timeOrYear = monthsDiff < 6 ? `${hours}:${mins}` : `${mtimeDate.getUTCFullYear()}`;
  const dateSegment = monthsDiff < 6 ? `${mon} ${String(day).padStart(2,'0')} ${timeOrYear}` : `${mon} ${String(day).padStart(2,'0')}  ${timeOrYear}`;

  return [
    fileStat.mode ? [
      fileStat.isDirectory() ? 'd' : '-',
      fileStat.mode & 256 ? 'r' : '-',
      fileStat.mode & 128 ? 'w' : '-',
      fileStat.mode & 64 ? 'x' : '-',
      fileStat.mode & 32 ? 'r' : '-',
      fileStat.mode & 16 ? 'w' : '-',
      fileStat.mode & 8 ? 'x' : '-',
      fileStat.mode & 4 ? 'r' : '-',
      fileStat.mode & 2 ? 'w' : '-',
      fileStat.mode & 1 ? 'x' : '-'
    ].join('') : fileStat.isDirectory() ? 'drwxr-xr-x' : '-rwxr-xr-x',
    '1',
    fileStat.uid || 1,
    fileStat.gid || 1,
    _.padStart(fileStat.size, 12),
    _.padStart(dateSegment, 12),
    fileStat.name
  ].join(' ');
}

function ep(fileStat) {
  const mtime = fileStat.mtime ? Math.floor(new Date(fileStat.mtime).getTime() / 1000) : null;
  const facts = _.compact([
    fileStat.dev && fileStat.ino ? `i${fileStat.dev.toString(16)}.${fileStat.ino.toString(16)}` : null,
    fileStat.size ? `s${fileStat.size}` : null,
    mtime !== null ? `m${mtime}` : null,
    fileStat.mode ? `up${(fileStat.mode & 4095).toString(8)}` : null,
    fileStat.isDirectory() ? '/' : 'r'
  ]).join(',');
  return `+${facts}\t${fileStat.name}`;
}
