import { BadRequestException, ParseUUIDPipe } from '@nestjs/common';

// ParseUUIDPipe with the team's error format, for any uuid param
export function uuidPipe(field: string) {
  return new ParseUUIDPipe({
    exceptionFactory: () =>
      new BadRequestException({
        statusCode: 400,
        errors: [{ field, code: 'ID_INVALID_FORMAT' }],
      }),
  });
}

export const parseId = uuidPipe('id');
export const parsePhotoId = uuidPipe('photoId');
export const parseCommentId = uuidPipe('commentId');
