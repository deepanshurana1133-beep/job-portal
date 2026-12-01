import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { randomUUID } from 'crypto';

@Injectable()
export class ResumeStorageService {
  async upload(file: Buffer): Promise<string> {
    const cloud = this.getConfiguredCloudinary();

    return new Promise((resolve, reject) => {
      const upload = cloud.uploader.upload_stream(
        {
          resource_type: 'raw',
          type: 'authenticated',
          public_id: `job-portal/resumes/${randomUUID()}.pdf`,
          overwrite: false,
        },
        (error, result) => {
          if (error) {
            reject(error);
            return;
          }
          if (!result?.public_id) {
            reject(new Error('Cloudinary did not return a resume public ID'));
            return;
          }
          resolve(result.public_id);
        },
      );

      upload.end(file);
    });
  }

  async download(publicId: string): Promise<Buffer> {
    const url = this.createDownloadUrl(publicId);
    let response: Response;
    try {
      response = await fetch(url);
    } catch {
      throw new ServiceUnavailableException(
        'Unable to retrieve resume from storage',
      );
    }

    if (response.status === 404) {
      throw new NotFoundException('Resume file not found');
    }
    if (!response.ok) {
      throw new ServiceUnavailableException(
        'Unable to retrieve resume from storage',
      );
    }

    return Buffer.from(await response.arrayBuffer());
  }

  private createDownloadUrl(publicId: string): string {
    if (!/^job-portal\/resumes\/[\da-f-]{36}\.pdf$/i.test(publicId)) {
      throw new NotFoundException('Resume file not found');
    }

    const cloud = this.getConfiguredCloudinary();
    return cloud.utils.private_download_url(publicId, 'pdf', {
      resource_type: 'raw',
      type: 'authenticated',
      expires_at: Math.floor(Date.now() / 1000) + 600,
    });
  }

  async removeAfterFailure(publicId: string): Promise<void> {
    try {
      await this.getConfiguredCloudinary().uploader.destroy(publicId, {
        resource_type: 'raw',
        type: 'authenticated',
      });
    } catch (error) {
      console.error(
        'Failed to remove an unreferenced resume from Cloudinary',
        error instanceof Error ? error.name : 'Unknown error',
      );
    }
  }

  private getConfiguredCloudinary() {
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
      process.env;
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      throw new InternalServerErrorException(
        'Resume storage is unavailable: configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET',
      );
    }

    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
    });
    return cloudinary;
  }
}
