import { Module } from "@nestjs/common";
import { ChatService } from "./chat.service";
import { ChatController } from "./chat.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Chat } from "./entity/chat.entity";
import { Message } from "./entity/message.entity";
import { User } from "../users/entities/user.entity";

@Module({
	imports: [TypeOrmModule.forFeature([Chat, Message, User])],
	controllers: [ChatController],
	providers: [ChatService],
})
export class ChatModule {}
