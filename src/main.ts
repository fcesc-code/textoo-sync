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

  const WHITELIST = [
    'https://textoo-fcd1f.web.app/',
    'https://textoo-fcd1f.web.app',
    'http://localhost:4200/',
    'http://localhost:4200',
    '*',
    undefined,
  ];
  const corsOptions = {
    origin: function (origin, callback) {
      console.log(origin);
      if (WHITELIST.filter((x) => x && x.startsWith(origin))) {
        console.log('The CORS policy for this site allow access from ', origin);
        callback(null, true);
      } else {
        console.log(
          '\n\n\nThe CORS policy for this site does not allow access from ',
          origin,
        );
        callback(
          new Error(
            '\n\n\n\n\n The CORS policy for this site does not allow access from ' +
              origin,
          ),
          false,
        );
      }
    },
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
