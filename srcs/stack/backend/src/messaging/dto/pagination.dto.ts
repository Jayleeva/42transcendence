import { IsOptional, IsUUID } from 'class-validator';

export class PaginationDto {
  @IsOptional()
  @IsUUID('4', { message: 'CURSOR_INVALID' })
  cursor?: string;
}