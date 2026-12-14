import { IsOptional, IsUUID } from 'class-validator';

//?cursor<id of the last item received> to get the next page
export class PostCursorDto {
  @IsOptional()
  @IsUUID('4', { message: 'CURSOR_INVALID' })
  cursor?: string;
}
