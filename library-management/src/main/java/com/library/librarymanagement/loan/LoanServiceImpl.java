package com.library.librarymanagement.loan;

import com.library.librarymanagement.book.BookItem;
import com.library.librarymanagement.book.BookService;
import com.library.librarymanagement.reader.ReaderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LoanServiceImpl implements LoanService {

    private final LoanRepository loanRepository;
    private final BookService bookService;
    private final ReaderService readerService;

    @Override
    // SỬA: Đón tham số durationDays ở đây
    public Loan createLoan(String readerId, String bookItemId, Integer durationDays) {
        // 1. Kiểm tra độc giả
        if (!readerService.isValidReader(readerId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Độc giả không hợp lệ"
            );
        }

        // 2. Nhờ BookService lấy BookItem và kiểm tra trạng thái
        BookItem item = bookService.getBookItemById(bookItemId);

        if (!item.getStatus().equals("AVAILABLE")) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cuốn sách vật lý này đã có người mượn hoặc bị hỏng"
            );
        }

        // Tính hạn trả (Mặc định 90 ngày nếu Frontend không gửi số ngày)
        int days = (durationDays != null && durationDays > 0) ? durationDays : 90;
        LocalDateTime due = LocalDateTime.now().plusDays(days);

        // 3. Tạo phiếu mượn
        Loan loan = Loan.builder()
                .readerId(readerId)
                .bookItemId(bookItemId)
                .borrowDate(LocalDateTime.now())
                .dueDate(due) // SỬA: Đã thêm dấu chấm (.) ở đầu
                .status("BORROWED")
                .build();
        Loan savedLoan = loanRepository.save(loan);

        // 4. Nhờ BookService cập nhật trạng thái sách thành Đã mượn
        bookService.updateBookItemStatus(bookItemId, "BORROWED");

        return savedLoan;
    }

    @Override
    public Loan returnBook(String loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy phiếu mượn"));

        // Cập nhật phiếu mượn
        loan.setReturnDate(LocalDateTime.now());
        loan.setStatus("RETURNED");
        loanRepository.save(loan);

        // Nhờ BookService cập nhật lại BẢN SAO thành "AVAILABLE"
        bookService.updateBookItemStatus(loan.getBookItemId(), "AVAILABLE");

        return loan;
    }

    @Override
    public List<Loan> getAllLoans() {
        return loanRepository.findAll();
    }
}