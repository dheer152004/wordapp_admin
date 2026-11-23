import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import GlobalSearch from './GlobalSearch';
import { searchCategoriesPage } from '../services/categoryService';
import { searchWords } from '../services/wordCacheService';

jest.mock('../services/categoryService', () => ({
  searchCategoriesPage: jest.fn(),
}));

jest.mock('../services/wordCacheService', () => ({
  searchWords: jest.fn(),
}));

function CurrentPath() {
  const location = useLocation();
  return <div data-testid="current-path">{location.pathname}</div>;
}

function renderSearch() {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Routes>
        <Route path="/dashboard" element={<><GlobalSearch /><CurrentPath /></>} />
        <Route path="/words" element={<CurrentPath />} />
        <Route path="/" element={<CurrentPath />} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  searchWords.mockResolvedValue([{ id: 1, word: 'Apple', meaning: 'A fruit' }]);
  searchCategoriesPage.mockResolvedValue({
    categories: [{ id: 2, name: 'Apple category', description: 'Fruit' }],
    totalPages: 1,
  });
});

test('shows word and category results in separate sections and opens the selected word', async () => {
  renderSearch();
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search words and categories' }), {
    target: { value: 'apple' },
  });

  expect(await screen.findByRole('heading', { name: 'Words (1)' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Categories (1)' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Word: Apple' }));

  expect(screen.getByTestId('current-path')).toHaveTextContent('/words');
});

test('opens the selected category result', async () => {
  renderSearch();
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search words and categories' }), {
    target: { value: 'apple' },
  });

  fireEvent.click(await screen.findByRole('button', { name: 'Category: Apple category' }));

  expect(screen.getByTestId('current-path')).toHaveTextContent('/');
});
