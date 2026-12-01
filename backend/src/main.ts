import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/http-exception.filter';

type CorsOptions = Parameters<NestExpressApplication['enableCors']>[0];

export async function createApp(): Promise<NestExpressApplication> {
  const jwtSecret = process.env.JWT_SECRET?.trim();
  if (
    !jwtSecret ||
    jwtSecret.length < 32 ||
    jwtSecret.includes('replace-this')
  ) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters');
  }

  if (!process.env.MONGODB_URI?.trim()) {
    throw new Error('MONGODB_URI must be configured');
  }

  const clientUrl = process.env.CLIENT_URL?.trim();
  if (!clientUrl) {
    throw new Error('CLIENT_URL must be configured with the frontend origin');
  }
  let clientOrigin: URL;
  try {
    clientOrigin = new URL(clientUrl);
  } catch {
    throw new Error('CLIENT_URL must be a valid frontend origin');
  }
  if (
    !['http:', 'https:'].includes(clientOrigin.protocol) ||
    clientOrigin.origin !== clientUrl
  ) {
    throw new Error(
      'CLIENT_URL must contain only the frontend origin, without a path or trailing slash',
    );
  }

  if (
    Boolean(process.env.EMAIL_USER) !==
    Boolean(process.env.EMAIL_PASSWORD)
  ) {
    throw new Error('EMAIL_USER and EMAIL_PASSWORD must be configured together');
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.use(helmet());
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const corsOptions: CorsOptions = {
    origin: clientUrl,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    credentials: true,
  };
  app.enableCors(corsOptions);

  await app.init();
  return app;
}

async function bootstrap() {
  const app = await createApp();
  const configuredPort = process.env.PORT ? Number(process.env.PORT) : 3000;
  if (
    !Number.isInteger(configuredPort) ||
    configuredPort < 1 ||
    configuredPort > 65535
  ) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  await app.listen(configuredPort);
}

if (require.main === module) {
  void bootstrap();
}
