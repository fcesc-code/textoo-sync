import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import { ServiceAccount } from 'firebase-admin';
import { DB_URI, FB_KEYS } from './KEYS/FIREBASE_KEYS';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService: ConfigService = app.get(ConfigService);
  const adminConfig: ServiceAccount = {
    projectId: FB_KEYS.project_id,
    clientEmail: FB_KEYS.client_email,
    privateKey: FB_KEYS.private_key,
  };

  const WHITELIST = ['https://textoo-fcd1f.web.app', 'http://localhost:4200'];
  const corsOptions = {
    // requests without origin (same site, curl, server to server) are allowed
    origin: (origin, callback) =>
      callback(null, !origin || WHITELIST.includes(origin)),
    allowedHeaders: [
      'origin',
      'x-requested-with',
      'x-http-method-override',
      'content-type',
      'accept',
      'authorization',
      'connection',
      'observe',
      'referer',
    ],
    // optionSuccessStatus: 200,
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    preflightContinue: false,
    optionSuccessStatus: 200,
  };

  admin.initializeApp({
    credential: admin.credential.cert(adminConfig),
    databaseURL: DB_URI,
  });

  app.enableCors(corsOptions);

  await app.listen(configService.get<string>('api') || 3010);
}
bootstrap();
