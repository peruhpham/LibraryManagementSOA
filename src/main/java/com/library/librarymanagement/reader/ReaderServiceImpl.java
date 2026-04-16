package com.library.librarymanagement.reader;

import com.library.librarymanagement.loan.LoanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReaderServiceImpl implements ReaderService {

    private final ReaderRepository readerRepository;

    // Inject thêm LoanRepository để kiểm tra phiếu mượn
    private final LoanRepository loanRepository;

    @Override
    public List<Reader> getAllReaders() {
        return readerRepository.findAll();
    }

    @Override
    public Reader getReaderById(String id) {
        return readerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy độc giả"
                ));
    }

    @Override
    public Reader addReader(Reader reader) {
        return readerRepository.save(reader);
    }

    @Override
    public Reader updateReader(String id, Reader updatedReader) {
        Reader existingReader = getReaderById(id);

        existingReader.setName(updatedReader.getName());
        existingReader.setEmail(updatedReader.getEmail());
        existingReader.setPhone(updatedReader.getPhone()); // Đảm bảo Entity Reader có trường phone

        return readerRepository.save(existingReader);
    }

    @Override
    public void deleteReader(String id) {
        // RÀNG BUỘC: Kiểm tra trong bảng Loan xem độc giả này còn phiếu nào status BORROWED không
        boolean hasActiveLoans = loanRepository.existsByReaderIdAndStatus(id, "BORROWED");

        if (hasActiveLoans) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Không thể xóa: Độc giả này hiện vẫn đang mượn sách và chưa trả hết."
            );
        }

        readerRepository.deleteById(id);
    }

    @Override
    public boolean isValidReader(String id) {
        return readerRepository.existsById(id);
    }
}