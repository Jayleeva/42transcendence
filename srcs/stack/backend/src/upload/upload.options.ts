import { BadRequestException } from '@nestjs/common';
import type { MulterModuleOptions } from '@nestjs/platform-express';

//Max 10mb
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export function invalidFileType(field: string) {
  return new BadRequestException({
    statusCode: 400,
    errors: [{ field, code: 'INVALID_FILE_TYPE' }],
  });
}

export function fileRequired(field: string) {
  return new BadRequestException({
    statusCode: 400,
    errors: [{ field, code: 'FILE_REQUIRED' }],
  });
}

export function imageUploadOptions(
  field: string,
  fields = 0,
): MulterModuleOptions {
  return {
    limits: { fileSize: MAX_IMAGE_SIZE, files: 1, fields },
    //Fast check on the client mimetype. sharp will be checkt the real byter after
    fileFilter: (_req, filed, callback) => {
      //svg refuse bc it can contain scripts
      if (
        !filed.mimetype.startsWith('image/') ||
        filed.mimetype === 'image/svg+xml'
      ) {
        return callback(invalidFileType(field), false);
      }
      callback(null, true);
    },
  };
}
