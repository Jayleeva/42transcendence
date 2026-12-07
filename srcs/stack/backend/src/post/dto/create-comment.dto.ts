import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

const MAX_COMMENT_LENGTH = 500;

export class CreateCommentDto {
  @IsNotEmpty({ message: 'COMMENT_EMPTY' })
  @IsString({ message: 'CONTENT_INVALID_TYPE' })
  @MaxLength(MAX_COMMENT_LENGTH, { message: 'CONTENT_TOO_LONG' })
  content: string;
}
