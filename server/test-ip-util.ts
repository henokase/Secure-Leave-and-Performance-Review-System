import express from 'express';
import { getClientIp } from './src/utils/getClientIp';

const app = express();

// Enable trust proxy
app.set('trust proxy', true);

app.get('/test-ip', (req, res) => {
  const ip = getClientIp(req);
  res.json({
    ip: ip,
    headers: req.headers,
    connectionRemoteAddress: req.connection?.remoteAddress,
    socketRemoteAddress: req.socket?.remoteAddress,
    reqIp: req.ip
  });
});

app.listen(3001, () => {
  console.log('IP test server running on port 3001');
});