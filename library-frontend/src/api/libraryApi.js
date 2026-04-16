// Nơi quản lý tất cả các hàm gọi Axios (Tách biệt logic API)

import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:8080' });

export const fetchBooks = () => API.get('/books');
export const fetchBookItems = () => API.get('/books/items'); 
export const fetchReaders = () => API.get('/readers');
export const fetchLoans = () => API.get('/loans');

export const addBook = (bookData) => API.post('/books', bookData);
export const createLoan = (data) => API.post('/loans', data);
export const returnBook = (loanId) => API.put(`/loans/${loanId}/return`);

//
export const updateBook = (id, bookData) => API.put(`/books/${id}`, bookData);
export const deleteBook = (id) => API.delete(`/books/${id}`);

export const addReader = (data) => API.post('/readers', data);
export const updateReader = (id, data) => API.put(`/readers/${id}`, data);
export const deleteReader = (id) => API.delete(`/readers/${id}`);