package com.library.librarymanagement.reader;

import java.util.List;

public interface ReaderService {
    List<Reader> getAllReaders();

    Reader getReaderById(String id);
    Reader addReader(Reader reader);
    Reader updateReader(String id, Reader reader);
    void deleteReader(String id);

    // Hàm quan trọng để giao tiếp với LoanService
    boolean isValidReader(String id);
}