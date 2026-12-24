import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DatabaseModule } from './database.module';
import { GameRecordsService } from './services/gameRecords.service';

/* The routes of the games, with a database that only records the calls */
describe('games > API', () => {
  let app: INestApplication;
  let url: string;
  const answer = (value: any) => jest.fn().mockResolvedValue(value);
  const db = {
    existsGame: jest.fn(async (id: string) => id === 'game'),
    getGame: answer({ title: 'A game' }),
    createGame: answer({ id: 'new' }),
    deleteGame: answer(null),
    listenGame: answer({ title: 'A game' }),
    addUserToGame: answer({ id: 'anna' }),
    removeUserFromGame: answer(null),
    checkUserInGame: answer(true),
    listenUsersInGame: answer([]),
    getGameStatus: answer({ closed: false }),
    listenGameStatus: answer({ closed: false }),
    updateGameStatus: answer(null),
    getGameScores: answer([1]),
    getGameScore: answer(1),
    listenGameScores: answer([1]),
    listenGameScore: answer(1),
    createGameScore: answer(null),
  };
  const call = async (method: string, path: string, body?: any) => {
    const response = await fetch(`${url}/${path}`, {
      method,
      headers: { 'content-type': 'application/json' },
      body: body && JSON.stringify(body),
    });
    return { status: response.status, body: await response.json() };
  };

  beforeAll(async () => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    const module = await Test.createTestingModule({ imports: [DatabaseModule] })
      .overrideProvider(GameRecordsService)
      .useValue(db)
      .compile();
    app = module.createNestApplication();
    await app.listen(0, '127.0.0.1');
    url = `${await app.getUrl()}/games`;
  });

  afterAll(async () => {
    await app?.close();
    jest.restoreAllMocks();
  });

  beforeEach(() => Object.values(db).forEach((method) => method.mockClear()));

  it.each([
    ['GET', 'live/game/game', 200, 'listenGame', ['game']],
    ['GET', 'static/game/game', 200, 'getGame', ['game']],
    ['POST', 'static/game/other', 201, 'createGame', ['other', { a: 1 }]],
    ['DELETE', 'static/game/game', 200, 'deleteGame', ['game']],
    ['GET', 'live/users/game', 200, 'listenUsersInGame', ['game']],
    ['GET', 'static/users/game/anna', 200, 'checkUserInGame', ['game', 'anna']],
    ['POST', 'static/users/game', 201, 'addUserToGame', ['game', { a: 1 }]],
    [
      'DELETE',
      'static/users/game/anna',
      200,
      'removeUserFromGame',
      ['game', 'anna'],
    ],
    ['GET', 'live/status/game', 200, 'listenGameStatus', ['game']],
    ['GET', 'static/status/game', 200, 'getGameStatus', ['game']],
    ['PUT', 'static/status/game', 200, 'updateGameStatus', ['game', { a: 1 }]],
    ['GET', 'live/scores/game', 200, 'listenGameScores', ['game']],
    ['GET', 'static/scores/game', 200, 'getGameScores', ['game']],
    ['GET', 'live/scores/game/anna', 200, 'listenGameScore', ['game', 'anna']],
    ['GET', 'static/scores/game/anna', 200, 'getGameScore', ['game', 'anna']],
  ])('%s %s', async (method, path, status, name, args) => {
    const body = ['POST', 'PUT'].includes(method) ? { a: 1 } : undefined;
    expect((await call(method, path, body)).status).toBe(status);
    expect(db[name]).toHaveBeenCalledWith(...args);
  });

  it('should save the score of the player who sends it', async () => {
    const score = { userId: 'anna', points: 5 };
    expect((await call('POST', 'static/scores/game', score)).status).toBe(201);
    expect(db.createGameScore).toHaveBeenCalledWith('game', 'anna', score);
  });

  it.each(['static/game', 'static/scores', 'static/status', 'live/users'])(
    'should reject an unknown game in %s',
    async (path) => {
      expect((await call('GET', `${path}/unknown`)).status).toBe(400);
    },
  );

  it('should reject the game when the database fails', async () => {
    db.existsGame.mockRejectedValueOnce(new Error('no connection'));
    expect((await call('GET', 'static/game/game')).status).toBe(400);
  });
});
