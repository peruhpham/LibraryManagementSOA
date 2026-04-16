package com.library.librarymanagement.book;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BookRepository extends MongoRepository<Book, String> {
    // MongoRepository đã cung cấp sẵn các hàm như save(), findById(), findAll(), deleteById()
    // Bạn không cần viết code cho các hàm cơ bản này.
}