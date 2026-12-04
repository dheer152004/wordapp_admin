import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { searchCategoriesPage } from '../services/categoryService';
import { searchWords } from '../services/wordCacheService';

const PAGE_SIZE = 50;

const extractWordList = (data) => [
  data,
  data?.words,
  data?.content,
  data?.data,
  data?.data?.words,
  data?.data?.content,
  data?.result,
  data?.payload,
].find(Array.isArray) || [];

const getTotalPages = (data, size) => {
  const candidates = [data, data?.data, data?.result, data?.payload].filter(
    value => value && typeof value === 'object' && !Array.isArray(value)
  );
  const metadata = candidates.find(value => (
    value.totalPages != null
    || value.totalElements != null
    || value.totalWords != null
    || value.totalCategories != null
  )) || {};
  const totalPages = Number(metadata.totalPages);
  if (Number.isFinite(totalPages) && totalPages > 0) return totalPages;

  const totalItems = Number(metadata.totalElements ?? metadata.totalWords ?? metadata.totalCategories);
  return Number.isFinite(totalItems) && totalItems > 0 ? Math.ceil(totalItems / size) : 1;
};

async function searchAllWords(query) {
  const firstPage = await searchWords(query, 0, PAGE_SIZE);
  const totalPages = getTotalPages(firstPage, PAGE_SIZE);
  const otherPages = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, index) => searchWords(query, index + 1, PAGE_SIZE))
  );
  return [firstPage, ...otherPages].flatMap(extractWordList);
}

async function searchAllCategories(query) {
  const firstPage = await searchCategoriesPage(query, 0, PAGE_SIZE);
  const otherPages = await Promise.all(
    Array.from({ length: firstPage.totalPages - 1 }, (_, index) => (
      searchCategoriesPage(query, index + 1, PAGE_SIZE)
    ))
  );
  return [firstPage, ...otherPages].flatMap(page => page.categories);
}

const getWordName = (word) => word.word ?? word.name ?? word.title ?? 'Unnamed word';
const getCategoryName = (category) => category.name ?? category.title ?? 'Unnamed category';

function GlobalSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ words: [], categories: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (trimmedQuery.length < 2) {
      setResults({ words: [], categories: [] });
      setLoading(false);
      setError('');
      return undefined;
    }

    let active = true;
    setLoading(true);
    setError('');
    setResults({ words: [], categories: [] });

    const timeoutId = setTimeout(async () => {
      try {
        const [words, categories] = await Promise.all([
          searchAllWords(trimmedQuery),
          searchAllCategories(trimmedQuery),
        ]);
        if (active) setResults({ words, categories });
      } catch {
        if (active) setError('Search could not be completed. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [query]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  const handleWordSelect = (word) => {
    const id = word.id ?? word.wordId ?? word._id;
    if (id == null) return;
    setIsOpen(false);
    navigate('/words', { state: { searchWordId: id } });
  };

  const handleCategorySelect = (category) => {
    if (category.id == null) return;
    setIsOpen(false);
    navigate('/', { state: { searchCategory: category } });
  };

  const clearSearch = () => {
    setQuery('');
    setIsOpen(false);
  };

  const showResults = isOpen && query.trim().length >= 2;

  return (
    <div className="global-search" ref={wrapperRef}>
      <div className="global-search-input-shell">
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={event => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={event => {
            if (event.key === 'Escape') setIsOpen(false);
          }}
          placeholder="Search words and categories..."
          role="combobox"
          aria-label="Search words and categories"
          aria-expanded={showResults}
          aria-controls="global-search-results"
          aria-autocomplete="list"
          autoComplete="off"
        />
        {query && (
          <button type="button" onClick={clearSearch} aria-label="Clear search" title="Clear search">
            <X size={15} aria-hidden="true" />
          </button>
        )}
      </div>
      {showResults && (
        <div className="global-search-results" id="global-search-results" role="region" aria-label="Search results">
          {loading && <div className="global-search-message" role="status">Searching...</div>}
          {error && <div className="global-search-message global-search-error" role="alert">{error}</div>}
          {!loading && !error && (
            <>
              <section className="global-search-section" aria-labelledby="global-search-words-heading">
                <h3 id="global-search-words-heading">Words ({results.words.length})</h3>
                {results.words.length ? results.words.map((word, index) => (
                  <button
                    className="global-search-result"
                    key={`word-${word.id ?? word.wordId ?? index}`}
                    type="button"
                    aria-label={`Word: ${getWordName(word)}`}
                    onClick={() => handleWordSelect(word)}
                  >
                    <strong>{getWordName(word)}</strong>
                    <span>{word.meaning ?? word.definition ?? word.description ?? ''}</span>
                  </button>
                )) : <p className="global-search-empty">No matching words.</p>}
              </section>
              <section className="global-search-section" aria-labelledby="global-search-categories-heading">
                <h3 id="global-search-categories-heading">Categories ({results.categories.length})</h3>
                {results.categories.length ? results.categories.map((category, index) => (
                  <button
                    className="global-search-result"
                    key={`category-${category.id ?? index}`}
                    type="button"
                    aria-label={`Category: ${getCategoryName(category)}`}
                    onClick={() => handleCategorySelect(category)}
                  >
                    <strong>{getCategoryName(category)}</strong>
                    <span>{category.description || category.genreName || ''}</span>
                  </button>
                )) : <p className="global-search-empty">No matching categories.</p>}
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default GlobalSearch;
