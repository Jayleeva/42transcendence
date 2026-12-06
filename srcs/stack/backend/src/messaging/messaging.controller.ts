import {
  Controller,
  Post,
  Get,
  UseGuards,
  Body,
  Res,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  BadRequestException,
  Query,
} from '@nestjs/common';
import type { Response } from 'express';
import { MessagingService } from './messaging.service';
import { SessionGuard } from '../auth/guards/session.guard';
import { CurrentUserId } from '../auth/decorators/current-user-id.decorator';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { CreateMessageDto } from './dto/create-message.dto';
import { PaginationDto } from './dto/pagination.dto';

@Controller('conversations')
export class MessagingController {
  constructor(private readonly messagingService: MessagingService) {}

  @Post()
  @UseGuards(SessionGuard)
  async createConversation(
    @CurrentUserId() userId: string,
    @Body() dto: CreateConversationDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.messagingService.createConversation(
      userId,
      dto.receiverId,
    );

    // Set the HTTP status depending on whether the conversation was created
    res.status(result.created ? HttpStatus.CREATED : HttpStatus.OK);

    return result.conversation;
  }

  @Get()
  @UseGuards(SessionGuard)
  getConversations(@CurrentUserId() userId: string) {
    return this.messagingService.getConversations(userId);
  }

  @Get(':id')
  @UseGuards(SessionGuard)
  getConversation(
    @CurrentUserId() userId: string,
    @Param(
      'id',
      new ParseUUIDPipe({
        version: '4',
        exceptionFactory: () =>
          new BadRequestException({
            statusCode: 400,
            errors: [{ field: 'id', code: 'CONVERSATION_ID_INVALID' }],
          }),
      }),
    )
    conversationId: string,
  ) {
    return this.messagingService.getConversation(userId, conversationId);
  }

  @Get(':id/messages')
  @UseGuards(SessionGuard)
  getMessages(
    @CurrentUserId() userId: string,
    @Param(
      'id',
      new ParseUUIDPipe({
        version: '4',
        exceptionFactory: () =>
          new BadRequestException({
            statusCode: 400,
            errors: [{ field: 'id', code: 'CONVERSATION_ID_INVALID' }],
          }),
      }),
    )
    conversationId: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.messagingService.getMessages(
      userId,
      conversationId,
      pagination.cursor,
    );
  }

  @Post(':id/messages')
  @UseGuards(SessionGuard)
  createMessage(
    @CurrentUserId() userId: string,
    @Param(
      'id',
      new ParseUUIDPipe({
        version: '4',
        exceptionFactory: () =>
          new BadRequestException({
            statusCode: 400,
            errors: [{ field: 'id', code: 'CONVERSATION_ID_INVALID' }],
          }),
      }),
    )
    conversationId: string,
    @Body() dto: CreateMessageDto,
  ) {
    return this.messagingService.createMessage(
      userId,
      conversationId,
      dto.content,
    );
  }
}
