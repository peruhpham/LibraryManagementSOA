package com.library.librarymanagement.loan;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LoanRepository extends MongoRepository<Loan, String> {
    boolean existsByReaderIdAndStatus(String id, String borrowed);
}