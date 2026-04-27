import {
    ConnectedSocket,
	MessageBody,
	OnGatewayConnection,
	OnGatewayDisconnect,
	OnGatewayInit,
	SubscribeMessage,
	WebSocketGateway,
	WebSocketServer,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { ChatService } from "./chat.service";
import { BroadcasterService } from "../shared/broadcaster/broadcaster.service";
import { SendMessageDto } from "./dto/send-message.dto";
import { registerWsAuthMiddleware, WsJwtAuthGuard } from "../auth/guards/ws-jwt-auth.guard";
import { UseGuards } from "@nestjs/common";
import { AuthService } from "../auth/auth.service";
import { WsThrottlerGuard } from "src/guards/ws-throttler-guard";
import { Throttle } from "@nestjs/throttler";

@UseGuards(WsThrottlerGuard)
@Throttle({default: { ttl: 1000, limit: 10, blockDuration: 5 * 1000}})
@WebSocketGateway({
	namespace: "/chat",
	cors: {
		origin: process.env.CORS_ORIGIN,
		methods: ["GET", "POST"],
		credentials: true,
	},
})
@UseGuards(WsJwtAuthGuard)
export class ChatGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  constructor
  (
    private readonly chatService:ChatService,
		private readonly broadcaster: BroadcasterService,
    private readonly authService: AuthService,
  ){}

  async afterInit(server: Server) { 

    registerWsAuthMiddleware(server,this.authService);
    this.broadcaster.bindServer(server);
  }

	@WebSocketServer() server!: Server;

  async handleConnection(client: Socket) { }

  async handleDisconnect(client: Socket)
  {
    // Remove from all tracked chat rooms and notification

  }


  @SubscribeMessage('chat:join-room')
  async handleUserJoin(
    @ConnectedSocket() client: Socket, 
    @MessageBody() roomId: number,
  )
  {
    // if (!client.data.user) return;
    try
    {
      await this.chatService.findConversationForUser(client.data.user.id, roomId)
      console.log(`${client.data.user.id} join room ${roomId}`);
      client.join(`chat-${roomId}`);
    }
    catch(e)
    {
      console.log('e:', e)
      client.disconnect();
      return;
    }

  }

  @SubscribeMessage('chat:leave_room')
  async handleUserLeave(
    @ConnectedSocket() client: Socket, 
    @MessageBody() roomId: number,
  )
  {
    try
    {
      await this.chatService.findConversationForUser(client.data.user.id, roomId)
      client.leave(`chat-${roomId}`);
    }
    catch
    {
      client.disconnect();
      return;
    }
  }

  @SubscribeMessage('chat:send_message')
  async handleSendMessage(
  @ConnectedSocket() client: Socket, 
  // @MessageBody() payload: SendMessageDto,
  @MessageBody() payload: {chatid: number, message: string},
  )
  {
    try
    {
      const room =  payload.chatid
      const currentUser = client.data.user;
      const chat = await this.chatService.findConversationForUser(currentUser.id, room)
      const new_message = await this.chatService.sendMessageWS(
        currentUser.id,
        payload.chatid,
        payload.message
      );

      this.broadcaster.broardcastToSneder(
        client,
        `chat:new_message`,
        {...new_message, isMine: true},
      );


      this.broadcaster.broardcastToRoomExceptCurrentClient(
        client,
        `chat-${room}`,
        `chat:new_message`,
        {...new_message, isMine: false},
      );

      const members = await this.chatService.getChatMembers(room);
      console.log('chat message:', payload.message);
      // for compiler
      if (!members) return;
      for (const member of members)
      {
        // notifiy the members of the chat with new events
        const notification  = await this.chatService.getContact(member, chat.id);
        this.broadcaster.broadcastToRoom(
          `chat-notifications-${member}`,
          'chat:notifications',
          notification
        );
      }

    }
    catch(e)
    {
      console.log('send:',e)
      client.disconnect();
      return;
    }
  }

  @SubscribeMessage('chat:unsubscribe-notification')
  async handleunSubscribeNotification(
    @ConnectedSocket() client: Socket,
  )
  {
    client.leave(`chat-notifications-${client.data.user.id}`)
  }

  @SubscribeMessage('chat:subscribe-notification')
  async handleSubscribeNotification(
    @ConnectedSocket() client: Socket,
  )
  {
    client.join(`chat-notifications-${client.data.user.id}`)
  }


}
