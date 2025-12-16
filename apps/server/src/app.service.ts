import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
  testHello(user: string): string {
    return `Hello ${user}`;
  }
}
