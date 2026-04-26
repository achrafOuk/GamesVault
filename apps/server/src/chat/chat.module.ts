import { Module } from "@nestjs/common";
import { ChatService } from "./chat.service";
import { ChatController } from "./chat.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Chat } from "./entity/chat.entity";
import { Message } from "./entity/message.entity";
import { User } from "../users/entities/user.entity";
import { ChatGateway } from "./chat.gateway";
import { AuthModule } from "../auth/auth.module";
import { UsersModule } from "../users/users.module";
import { BroadcasterService } from "../shared/broadcaster/broadcaster.service";
import { UsersSessionService } from "../users/users-session.service";

@Module({
	imports: [
		TypeOrmModule.forFeature([Chat, Message, User]),
		AuthModule,
		UsersModule,
	],
	controllers: [ChatController],
	providers: [ChatService, BroadcasterService, ChatGateway],
})
export class ChatModule {}
