import { IsOptional, IsUUID } from 'class-validator';

export class PostCursorDto {
  @IsOptional()
  @IsUUID('4', { message: 'CURSOR_INVALID' })
  cursor?: string;
}
