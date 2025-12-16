import {Controller, Get, Param, Req, Res} from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get(':username')
  testHello(@Param() params: {username: string}) {
    // res.ok;
    return this.appService.testHello(params.username);
  }
}
