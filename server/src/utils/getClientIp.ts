import { Request } from 'express';

/**
 * Extracts the real IP address from the request, handling various proxy headers
 * and private IP addresses.
 * 
 * @param req - Express request object
 * @returns The real IP address of the client
 */
export function getClientIp(req: Request): string {
  // Check for x-forwarded-for header (standard proxy header)
  if (req.headers['x-forwarded-for']) {
    // x-forwarded-for can be a comma-separated list of IPs
    // The first one is the original client IP
    const forwardedIps = req.headers['x-forwarded-for'].toString().split(',');
    const clientIp = forwardedIps[0].trim();
    
    // Skip private/reserved IP ranges
    if (!isPrivateIp(clientIp)) {
      return clientIp;
    }
  }

  // Check for x-real-ip header (used by some proxies like Nginx)
  if (req.headers['x-real-ip'] && !isPrivateIp(req.headers['x-real-ip'].toString())) {
    return req.headers['x-real-ip'].toString();
  }

  // Check for x-client-ip header
  if (req.headers['x-client-ip'] && !isPrivateIp(req.headers['x-client-ip'].toString())) {
    return req.headers['x-client-ip'].toString();
  }

  // Check for cf-connecting-ip header (Cloudflare)
  if (req.headers['cf-connecting-ip'] && !isPrivateIp(req.headers['cf-connecting-ip'].toString())) {
    return req.headers['cf-connecting-ip'].toString();
  }

  // Check for fastly-client-ip header (Fastly CDN)
  if (req.headers['fastly-client-ip'] && !isPrivateIp(req.headers['fastly-client-ip'].toString())) {
    return req.headers['fastly-client-ip'].toString();
  }

  // Check for true-client-ip header (Akamai and Cloudflare)
  if (req.headers['true-client-ip'] && !isPrivateIp(req.headers['true-client-ip'].toString())) {
    return req.headers['true-client-ip'].toString();
  }

  // Check for x-cluster-client-ip header
  if (req.headers['x-cluster-client-ip'] && !isPrivateIp(req.headers['x-cluster-client-ip'].toString())) {
    return req.headers['x-cluster-client-ip'].toString();
  }

  // Check for x-original-forwarded-for header
  if (req.headers['x-original-forwarded-for']) {
    const originalForwardedIps = req.headers['x-original-forwarded-for'].toString().split(',');
    const clientIp = originalForwardedIps[0].trim();
    
    if (!isPrivateIp(clientIp)) {
      return clientIp;
    }
  }

  // Fallback to connection.remoteAddress
  if (req.connection?.remoteAddress && !isPrivateIp(req.connection.remoteAddress)) {
    return req.connection.remoteAddress;
  }

  // Fallback to socket.remoteAddress
  if (req.socket?.remoteAddress && !isPrivateIp(req.socket.remoteAddress)) {
    return req.socket.remoteAddress;
  }

  // Fallback to ip property
  if (req.ip && !isPrivateIp(req.ip)) {
    return req.ip;
  }

  // For localhost/development, return a valid IP address
  // reCAPTCHA requires a valid IP address, not "::1"
  const ip = (
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    req.ip ||
    '127.0.0.1'
  );
  
  // Convert "::1" to "127.0.0.1" for reCAPTCHA compatibility
  return ip === '::1' ? '127.0.0.1' : ip;
}

/**
 * Checks if an IP address is private or reserved
 * 
 * @param ip - IP address to check
 * @returns true if the IP is private/reserved, false otherwise
 */
function isPrivateIp(ip: string): boolean {
  // Handle IPv4 mapped IPv6 addresses
  const ipv4 = ip.includes(':') ? ip.split(':').pop() : ip;
  
  if (!ipv4) return true;

  // IPv4 private ranges
  const parts = ipv4.split('.').map(Number);
  
  if (parts.length !== 4) return true;
  
  // 10.x.x.x
  if (parts[0] === 10) return true;
  
  // 172.16.x.x - 172.31.x.x
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  
  // 192.168.x.x
  if (parts[0] === 192 && parts[1] === 168) return true;
  
  // 127.x.x.x (localhost) - but we'll allow 127.0.0.1 for reCAPTCHA
  if (parts[0] === 127 && ipv4 !== '127.0.0.1') return true;
  
  // 0.x.x.x
  if (parts[0] === 0) return true;
  
  // 169.254.x.x (link-local)
  if (parts[0] === 169 && parts[1] === 254) return true;
  
  return false;
}