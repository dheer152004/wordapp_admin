import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import GlobalSearch from './GlobalSearch';
import { searchCategoriesPage } from '../services/categoryService';
import { searchWords } from '../services/wordCacheService';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

jest.mock('../services/categoryService', () => ({
  searchCategoriesPage: jest.fn(),
}));

jest.mock('../services/wordCacheService', () => ({
  searchWords: jest.fn(),
}));

beforeEach(() => {
  mockNavigate.mockClear();
  searchWords.mockResolvedValue([{ id: 1, word: 'Apple', meaning: 'A fruit' }]);
  searchCategoriesPage.mockResolvedValue({
    categories: [{ id: 2, name: 'Apple category', description: 'Fruit' }],
    totalPages: 1,
  });
});

test('shows word and category results in separate sections and opens the selected word', async () => {
  render(<GlobalSearch />);
  fireEvent.change(screen.getByRole('combobox', { name: 'Search words and categories' }), {
    target: { value: 'apple' },
  });

  expect(await screen.findByRole('heading', { name: 'Words (1)' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Categories (1)' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Word: Apple' }));

  expect(mockNavigate).toHaveBeenCalledWith('/words', { state: { searchWordId: 1 } });
});

test('opens the selected category result', async () => {
  render(<GlobalSearch />);
  fireEvent.change(screen.getByRole('combobox', { name: 'Search words and categories' }), {
    target: { value: 'apple' },
  });

  fireEvent.click(await screen.findByRole('button', { name: 'Category: Apple category' }));

  expect(mockNavigate).toHaveBeenCalledWith('/', {
    state: { searchCategory: { id: 2, name: 'Apple category', description: 'Fruit' } },
  });
});
