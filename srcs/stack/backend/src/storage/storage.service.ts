import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { invalidFileType } from '../upload/upload.options';

const ALLOWED_FORMATS = ['jpeg', 'png', 'webp', 'tiff', 'heif', 'gif'];
const PUBLIC_PREFIX = '/uploads/';
//512x512 square cropped to fill
export const AVATAR_RESIZE = { width: 512, height: 512, fit: 'cover' } as const;
//max 1080px, ratio kept && never enlarged
export const PHOTO_RESIZE = {
  width: 1080,
  height: 1080,
  fit: 'inside',
  withoutEnlargement: true,
} as const;
export type SavedImage = { url: string; width: number; height: number };

@Injectable()
export class StorageService {
  private readonly root = path.resolve(process.env.UPLOAD_DIR ?? 'uploads');

  //save image return only URL (avatar and pet)
  async saveImage(
    buffer: Buffer,
    folder: string,
    field: string,
    resize: sharp.ResizeOptions,
  ): Promise<string> {
    const saved = await this.saveImageWithSize(buffer, folder, field, resize);
    return saved.url;
  }

  //save has wepb with randomUuid, return url + final size
  async saveImageWithSize(
    buffer: Buffer,
    folder: string,
    field: string,
    resize: sharp.ResizeOptions,
  ): Promise<SavedImage> {
    const { data, info } = await this.toWebp(buffer, field, resize);
    const relative = path.posix.join(folder, `${randomUUID()}.webp`);
    const absolute = this.resolveInside(relative);

    await mkdir(path.dirname(absolute), { recursive: true });
    await writeFile(absolute, data);
    return {
      url: PUBLIC_PREFIX + relative,
      width: info.width,
      height: info.height,
    };
  }

  //Delete one file
  async remove(url: string | null | undefined): Promise<void> {
    if (!url?.startsWith(PUBLIC_PREFIX)) return;
    await rm(this.resolveInside(url.slice(PUBLIC_PREFIX.length)), {
      force: true,
    });
  }

  async removeDir(folder: string): Promise<void> {
    await rm(this.resolveInside(folder), { recursive: true, force: true });
  }

  //Block path thant would leave uplaod folder
  private resolveInside(relative: string): string {
    const absolute = path.resolve(this.root, relative);
    if (!absolute.startsWith(this.root + path.sep)) {
      throw new Error(`Path outside upload dir: ${relative}`);
    }
    return absolute;
  }

  //Check the real format, rotate, resize and convert
  private async toWebp(
    buffer: Buffer,
    field: string,
    resize: sharp.ResizeOptions,
  ) {
    try {
      const image = sharp(buffer);
      //here sharp read the magic bytes for find real format
      const { format, compression } = await image.metadata();

      const allowed = format !== undefined && ALLOWED_FORMATS.includes(format);
      const isHeic = format === 'heif' && compression !== 'av1';
      if (!allowed || isHeic) throw invalidFileType(field);

      return await image
        .rotate()
        .resize(resize)
        .webp({ quality: 80 })
        .toBuffer({ resolveWithObject: true });
    } catch {
      throw invalidFileType(field);
    }
  }
}
