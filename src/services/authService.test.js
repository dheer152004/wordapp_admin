import axios from 'axios';
import { getAccessToken, getRefreshToken, refreshTokens } from './authService';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

describe('authService token refresh', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test('shares one refresh request and stores only the rotated tokens', async () => {
    localStorage.setItem('token', 'expired-access');
    localStorage.setItem('refreshToken', 'current-refresh');
    axios.post.mockResolvedValue({
      data: { token: 'new-access', refreshToken: 'rotated-refresh' },
    });

    const firstRefresh = refreshTokens();
    const secondRefresh = refreshTokens();

    expect(firstRefresh).toBe(secondRefresh);
    await expect(Promise.all([firstRefresh, secondRefresh])).resolves.toEqual([
      'new-access',
      'new-access',
    ]);

    expect(axios.post).toHaveBeenCalledTimes(1);
    expect(axios.post).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/refresh$/),
      { refreshToken: 'current-refresh' },
      expect.objectContaining({ headers: expect.objectContaining({ Accept: 'application/json' }) })
    );
    expect(getAccessToken()).toBe('new-access');
    expect(getRefreshToken()).toBe('rotated-refresh');
  });

  test('clears credentials when the refresh request fails', async () => {
    localStorage.setItem('token', 'expired-access');
    localStorage.setItem('refreshToken', 'invalid-refresh');
    localStorage.setItem('user', JSON.stringify({ username: 'admin', roles: ['ADMIN'] }));
    axios.post.mockRejectedValue(new Error('Unauthorized'));

    await expect(refreshTokens()).rejects.toThrow('Unauthorized');

    expect(getAccessToken()).toBeNull();
    expect(getRefreshToken()).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });
});
