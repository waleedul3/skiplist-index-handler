const { spawn } = require('child_process');
const path = require('path');
const WebSocket = require('ws');
const fetch = require('node-fetch');
const { expect } = require('chai');

describe('Integration: WebSocket and benchmark', function() {
  this.timeout(20000);
  let proc;
  const cwd = path.join(__dirname, '..');
  const PORT = 4001;

  before((done)=>{
    // start server with SKIP_DB to avoid Mongo connection
    proc = spawn('node', ['src/server.js'], { cwd, env: Object.assign({}, process.env, { SKIP_DB: '1', PORT: String(PORT) }) });
    proc.stdout.on('data', (d)=>{
      const s = d.toString();
      // wait for server to be ready
      if (s.includes('Server listening on port')) done();
    });
    proc.stderr.on('data', (d)=>{});
  });

  after(()=>{
    if (proc) proc.kill();
  });

  it('receives initial state over WebSocket and reacts to insert', (done)=>{
    const ws = new WebSocket(`ws://localhost:${PORT}`);
    let gotState = false;
    ws.on('message', (data)=>{
      const msg = JSON.parse(data);
      if (msg.type === 'state' && !gotState) {
        gotState = true;
        // now insert an item
        fetch(`http://localhost:${PORT}/api/insert`, { method:'POST', body: JSON.stringify({ key: 'test123', value: { test: true } }), headers: { 'Content-Type': 'application/json' } })
          .then(()=>{})
          .catch(()=>{});
      }
      if (msg.type === 'notification' && msg.data && msg.data.type === 'insert') {
        ws.close();
        return done();
      }
    });
  });

  it('benchmark endpoint returns metrics', async ()=>{
    const res = await fetch(`http://localhost:${PORT}/api/benchmark`, { method:'POST', body: JSON.stringify({ sampleSize:100, queries:50 }), headers: { 'Content-Type': 'application/json' } });
    const json = await res.json();
    expect(json).to.have.property('skiplist_ms');
    expect(json).to.have.property('array_ms');
  });
});
