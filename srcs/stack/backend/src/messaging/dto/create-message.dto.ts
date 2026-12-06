import { Transform } from 'class-transformer';
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateMessageDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'MESSAGE_CONTENT_INVALID_TYPE' })
  @IsNotEmpty({ message: 'MESSAGE_CONTENT_REQUIRED' })
  @MaxLength(2000, { message: 'MESSAGE_CONTENT_TOO_LONG' })
  content: string;
}
