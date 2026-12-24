import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { UsersRepository } from './users.repository';

describe('UsersRepository', () => {
  const exec = jest.fn();
  const model = { findOne: jest.fn(() => ({ exec })) };
  let repository: UsersRepository;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UsersRepository,
        { provide: getModelToken('users', 'users'), useValue: model },
      ],
    }).compile();

    repository = module.get<UsersRepository>(UsersRepository);
  });

  it('should find a user by email', async () => {
    const user = { email: 'user@example.com' };
    exec.mockResolvedValue(user);

    expect(await repository.findByEmail(user.email)).toBe(user);
    expect(model.findOne).toHaveBeenCalledWith({ email: user.email });
  });

  it('should tell whether an alias is already used', async () => {
    exec.mockResolvedValueOnce({}).mockResolvedValueOnce(null);

    expect(await repository.exists({ alias: 'a' } as any)).toBe(true);
    expect(await repository.exists({ alias: 'b' } as any)).toBe(false);
  });
});
