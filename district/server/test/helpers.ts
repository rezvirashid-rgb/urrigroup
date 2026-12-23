/** Stand-ins for HubSpot, Brevo and a mail server, plus a clean database per test file. */
import { createServer } from 'node:http';
import net, { type AddressInfo } from 'node:net';
import type { Config } from '../src/config.ts';
import { loadConfig } from '../src/config.ts';

export interface Call { method: string; path: string; headers: Record<string, unknown>; body: any }
export async function fakeApis() {
  const calls: Call[] = [], contacts = new Map<string, { id: string; properties: Record<string, string> }>();
  const s = { calls, contacts, fail: null as null | ((c: Call) => number), hideContacts: false, base: '', close: () => new Promise<void>((r) => { server.closeAllConnections(); server.close(() => r()); }) };
  let id = 1000;
  const server = createServer((req, res) => {
    let raw = ''; req.on('data', (d) => { raw += d; }); req.on('end', () => {
      const call: Call = { method: req.method!, path: req.url!, headers: req.headers, body: raw ? JSON.parse(raw) : null }; calls.push(call);
      const send = (code: number, body?: unknown) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(body ? JSON.stringify(body) : ''); };
      const bad = s.fail?.(call); if (bad) return send(bad, { message: 'made to fail' });
      if (call.path.startsWith('/brevo')) return call.headers['api-key'] === 'brevo-key' ? send(201, { id: 1 }) : send(401, { message: 'Key not found' });
      if (call.headers.authorization !== 'Bearer hub-token') return send(401, { message: 'Authentication failed' });
      const get = /^\/crm\/v3\/objects\/contacts\/([^/?]+)\?idProperty=email/.exec(call.path);
      if (call.method === 'GET' && get) { const c = contacts.get(decodeURIComponent(get[1]!)); return c && !s.hideContacts ? send(200, c) : send(404, { message: 'not found' }); }
      if (call.method === 'POST' && call.path === '/crm/v3/objects/contacts') {
        const old = contacts.get(call.body.properties.email); if (old) return send(409, { message: `Contact already exists. Existing ID: ${old.id}` });
        const c = { id: String(++id), properties: call.body.properties }; contacts.set(c.properties.email, c); return send(201, c);
      }
      if (call.method === 'PATCH') return send(200, { id: call.path.split('/').pop() });
      return send(201, { id: String(++id) });
    });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r)); s.base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return s;
}

export async function fakeMail() {
  const messages: { to: string[]; data: string }[] = [];
  const server = net.createServer((c) => {
    let buf = '', data = false, to: string[] = []; c.write('220 test\r\n'); c.on('error', () => {});
    c.on('data', (d) => { buf += d.toString(); for (;;) {
      if (data) { const end = buf.indexOf('\r\n.\r\n'); if (end < 0) return; messages.push({ to, data: buf.slice(0, end) }); buf = buf.slice(end + 5); data = false; to = []; c.write('250 ok\r\n'); continue; }
      const i = buf.indexOf('\r\n'); if (i < 0) return; const line = buf.slice(0, i); buf = buf.slice(i + 2);
      if (/^EHLO/i.test(line)) c.write('250 test\r\n'); else if (/^RCPT/i.test(line)) { to.push(line); c.write('250 ok\r\n'); } else if (/^DATA/i.test(line)) { data = true; c.write('354 go\r\n'); } else if (/^QUIT/i.test(line)) c.end('221 bye\r\n'); else c.write('250 ok\r\n');
    } });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  return { messages, port: (server.address() as AddressInfo).port, close: () => new Promise<void>((r) => server.close(() => r())) };
}

export const TEST_DB = process.env.TEST_DATABASE_URL;
export const testConfig = (extra: Record<string, string>): Config => loadConfig({ SITE_URL: 'https://urrigroup.test', DATABASE_URL: TEST_DB, LIMIT_GAP_SECONDS: '0', LIMIT_PER_HOUR: '1000', ...extra });
