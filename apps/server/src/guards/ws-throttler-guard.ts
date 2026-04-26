import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerRequest } from '@nestjs/throttler';

@Injectable()
export class WsThrottlerGuard extends ThrottlerGuard {
  async handleRequest({context, limit, ttl, throttler,blockDuration}: ThrottlerRequest): Promise<boolean> {
    const client = context.switchToWs().getClient();
    // Use the client's IP or a unique identifier (like a user ID) for tracking
    const ip = client.conn.remoteAddress || client._socket.remoteAddress;
    const key = this.generateKey(context, ip, throttler.name || "default");
    const { totalHits } = await this.storageService.increment(key, ttl, limit, blockDuration, throttler.name || "default");

    if (totalHits > limit) {
    //   throw new Error('ThrottlerException: Too Many Requests');
      return false;
    }

    return true;
  }
}