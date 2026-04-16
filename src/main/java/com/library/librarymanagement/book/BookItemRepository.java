package com.library.librarymanagement.book;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BookItemRepository extends MongoRepository<BookItem, String> {
    List<BookItem> findByBookId(String bookId);
    boolean existsByBookIdAndStatus(String bookId, String status);
}