import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import * as functions from 'firebase-functions';
import * as express from 'express';

const server = express();

export const createNestServer = async (
  expressInstance: express.Application,
) => {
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

  const app = await NestFactory.create(
    AppModule,
    new ExpressAdapter(expressInstance),
  );

  app.enableCors(corsOptions);

  await app.init();
  return app;
};

createNestServer(server)
  .then(() => console.log('Nest Ready'))
  .catch((e) => console.log('Nest could not start', e));

export const api = functions.region('europe-west1').https.onRequest(server);
