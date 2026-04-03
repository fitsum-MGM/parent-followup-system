import api from './api';

// Library Books
export const getBooks = () =>
    api.get('/library/books/');

export const createBook = (data) =>
    api.post('/library/books/', data);

export const updateBook = (id, data) =>
    api.patch(`/library/books/${id}/`, data);

export const deleteBook = (id) =>
    api.delete(`/library/books/${id}/`);

// Book Loans
export const getLoans = () =>
    api.get('/library/loans/');

export const createLoan = (data) =>
    api.post('/library/loans/', data);

export const returnLoan = (loanId) =>
    api.patch(`/library/loans/${loanId}/return/`);
