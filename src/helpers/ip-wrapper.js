const ipaddr = require('ipaddr.js');

function parse(address){
  try { return ipaddr.parse(address); } catch (e) { return null; }
}

function sameIPv4(a,b){
  return a.kind && a.kind() === 'ipv4' && b.kind && b.kind() === 'ipv4' && a.toString() === b.toString();
}

function extractIPv4fromMapped(v6){
  if (v6 && v6.kind && v6.kind() === 'ipv6' && v6.isIPv4MappedAddress && v6.isIPv4MappedAddress()) {
    return v6.toIPv4Address().toString();
  }
  return null;
}


function isEqual(a,b){
  // Fast path exact match
  if (a === b) return true;

  // Normalize common loopback textual variants early
  const normalizeLiteral = (v) => (v === '::1' || v === '::ffff:127.0.0.1') ? '127.0.0.1' : v;
  a = normalizeLiteral(a);
  b = normalizeLiteral(b);
  if (a === b) return true;
  const pa = parse(a); const pb = parse(b);
  if (!pa || !pb) return false;

  // Direct normalized comparison
  if (pa.toNormalizedString() === pb.toNormalizedString()) return true;

  // Extract mapped IPv4 (if any)
  const aMap = extractIPv4fromMapped(pa);
  const bMap = extractIPv4fromMapped(pb);

  // Loopback equivalence (any loopback form). Normalize all loopback variants to 127.0.0.1
  const normalizeLoopback = (parsed, mapped) => {
    if (!parsed) return null;
    const kind = parsed.kind && parsed.kind();
    if (kind === 'ipv4') {
      if (parsed.toString() === '127.0.0.1') return '127.0.0.1';
    } else if (kind === 'ipv6') {
      if (parsed.isLoopback && parsed.isLoopback()) return '127.0.0.1';
      // If it's an IPv4-mapped address convert and re-check
      if (mapped === '127.0.0.1') return '127.0.0.1';
    }
    return null;
  };
  const aLoop = normalizeLoopback(pa, aMap);
  const bLoop = normalizeLoopback(pb, bMap);
  if (aLoop && bLoop) return true;

  // IPv4 mapped ↔ raw IPv4 equivalence (non-loopback)
  if (aMap && pb.kind && pb.kind() === 'ipv4' && aMap === pb.toString()) return true;
  if (bMap && pa.kind && pa.kind() === 'ipv4' && bMap === pa.toString()) return true;

  // Plain IPv4 equivalence
  if (sameIPv4(pa,pb)) return true;

  return false;
}

module.exports = { isEqual };
