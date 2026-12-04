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
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { SessionGuard } from '../auth/guards/session.guard';
import { CurrentUserId } from '../auth/decorators/current-user-id.decorator';
import { CreatePostDto } from './dto/create-post.dto';
import { PostService } from './post.service';
import { imageUploadOptions } from '../upload/upload.options';
import { UploadExceptionFilter } from '../upload/upload-exception.filter';
import { parseId } from '../common/pipes/parse-id.pipe';

@UseGuards(SessionGuard)
@Controller()
export class PostController {
  constructor(private readonly postService: PostService) {}

  @Post('posts')
  @UseFilters(new UploadExceptionFilter('image'))
  @UseInterceptors(FileInterceptor('image', imageUploadOptions('image', 1)))
  create(
    @CurrentUserId() userId: string,
    @Body() dto: CreatePostDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    return this.postService.create(userId, dto, file?.buffer);
  }

  @Get('posts/:id')
  findOne(@CurrentUserId() userId: string, @Param('id', parseId) id: string) {
    return this.postService.findOne(userId, id);
  }

  @Delete('posts/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUserId() userId: string, @Param('id', parseId) id: string) {
    return this.postService.remove(userId, id);
  }
}
