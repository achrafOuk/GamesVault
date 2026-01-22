import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from "socket.io";
import { UsersService } from './users.service';

@WebSocketGateway({namespace: 'presence',cors: {origin: "*"}})
export class OnlineUserGateway   implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit{

  constructor(private userService: UsersService) { }

  afterInit(@ConnectedSocket() server: Socket) {
  }

  handleDisconnect(client: any) 
  {

    this.userService.setOffline(+client.data.id, client.id);
  }
  handleConnection(@ConnectedSocket() client: Socket) {
    const cookie = client.handshake.headers.cookie;
    console.log('cookies in ws:', cookie);
    const token = cookie
    ?.split('; ')
    .find(c => c.startsWith('access_token='))
    ?.split('=')[1];
    if (!token)
    {
      console.log('desconnect unwanted guest (Joe)');
      client.disconnect(); 
      return ;
    }
    client.data.id = +token;
    console.log('user id:', +client.data.id);   
    this.userService.setOnline(+client.data.id , client.id);
    console.log('online user:',this.userService.onlineUsers);
  }
}
