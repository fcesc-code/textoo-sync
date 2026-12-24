import { HttpStatus } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersRepository } from '../repositories/users.repository';

const mockResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn((body) => body),
});

describe('UsersController', () => {
  it('should return the requested user', async () => {
    const user = { alias: 'Mr.Robot' };
    const usersRepository = { findById: jest.fn().mockResolvedValue(user) };
    const module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersRepository, useValue: usersRepository }],
    }).compile();
    const res = mockResponse();

    const controller = module.get<UsersController>(UsersController);

    expect(await controller.getUser(res, '1')).toBe(user);
    expect(usersRepository.findById).toHaveBeenCalledWith('1');
    expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
  });
});
