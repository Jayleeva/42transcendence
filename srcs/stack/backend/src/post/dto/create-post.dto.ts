import { IsOptional, IsString, MaxLength } from 'class-validator';

const MAX_CONTENT_LENGTH = 2000;

//Only for text, image is read by Multer
export class CreatePostDto {
  @IsOptional()
  @IsString({ message: 'CONTENT_INVALID_TYPE' })
  @MaxLength(MAX_CONTENT_LENGTH, { message: 'CONTENT_TOO_LONG' })
  content?: string;
}
