import {
  Body,
  Controller,
  Post,
  UseGuards,
  UploadedFile,
  UseFilters,
  UseInterceptors,
  Get,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { SessionGuard } from '../auth/guards/session.guard';
import { CurrentUserId } from '../auth/decorators/current-user-id.decorator';
import { CreatePostDto } from './dto/create-post.dto';
import { PostService } from './post.service';
import { imageUploadOptions } from '../upload/upload.options';
import { UploadExceptionFilter } from '../upload/upload-exception.filter';
import { parseId, parseCommentId } from '../common/pipes/parse-id.pipe';
import { PostCursorDto } from './dto/post-cursor.dto';
import { CreateCommentDto } from './dto/create-comment.dto';

@UseGuards(SessionGuard)
@Controller()
export class PostController {
  constructor(private readonly postService: PostService) {}

  @Post('posts')
  //Multer errors in team format
  @UseFilters(new UploadExceptionFilter('image'))
  //Multipart form: image + 1 text field
  @UseInterceptors(FileInterceptor('image', imageUploadOptions('image', 1)))
  create(
    @CurrentUserId() userId: string,
    @Body() dto: CreatePostDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    return this.postService.create(userId, dto, file?.buffer);
  }

  @Get('posts')
  findFeed(@CurrentUserId() userId: string, @Query() query: PostCursorDto) {
    return this.postService.findFeed(userId, query.cursor);
  }

  @Get('posts/:id')
  findOne(@CurrentUserId() userId: string, @Param('id', parseId) id: string) {
    return this.postService.findOne(userId, id);
  }

  @Get('users/:id/posts')
  findByAuthor(
    @CurrentUserId() userId: string,
    @Param('id', parseId) id: string,
    @Query() query: PostCursorDto,
  ) {
    return this.postService.findByAuthor(userId, id, query.cursor);
  }

  @Delete('posts/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUserId() userId: string, @Param('id', parseId) id: string) {
    return this.postService.remove(userId, id);
  }

  @Post('posts/:id/like')
  @HttpCode(HttpStatus.OK)
  like(@CurrentUserId() userId: string, @Param('id', parseId) id: string) {
    return this.postService.like(userId, id);
  }

  @Delete('posts/:id/like')
  unlike(@CurrentUserId() userId: string, @Param('id', parseId) id: string) {
    return this.postService.unlike(userId, id);
  }

  @Post('posts/:id/comments')
  createComment(
    @CurrentUserId() userId: string,
    @Param('id', parseId) id: string,
    @Body() dto: CreateCommentDto,
  ) {
    return this.postService.createComment(userId, id, dto);
  }

  @Get('posts/:id/comments')
  findComments(
    @Param('id', parseId) id: string,
    @Query() query: PostCursorDto,
  ) {
    return this.postService.findComments(id, query.cursor);
  }

  @Delete('posts/:id/comments/:commentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeComment(
    @CurrentUserId() userId: string,
    @Param('id', parseId) id: string,
    @Param('commentId', parseCommentId) commentId: string,
  ) {
    return this.postService.removeComment(userId, id, commentId);
  }
}
