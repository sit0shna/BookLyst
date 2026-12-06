package com.library_management.Service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.library_management.Repository.LoanRepository;
import com.library_management.Repository.BookCopyRepository;
import com.library_management.entity.Loan;
import com.library_management.entity.BookCopy;

@Service
public class LoanService {

    private final LoanRepository loanRepository;
    private final BookCopyRepository bookCopyRepository;

    public LoanService(
            LoanRepository loanRepository,
            BookCopyRepository bookCopyRepository) {
        this.loanRepository = loanRepository;
        this.bookCopyRepository = bookCopyRepository;
    }

    public List<Loan> getAllLoans() {
        return loanRepository.findAll();
    }

    public Loan getLoanById(Long id) {
        return loanRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Loan not found"));
    }

    @Transactional
    public Loan addLoan(Loan loan) {
        validateLoan(loan);

        BookCopy copy = getCopy(loan.getCopyId());

        if (!"Available".equalsIgnoreCase(copy.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "This book copy is not available");
        }

        loan.setStatus("Active");
        copy.setStatus("Borrowed");

        bookCopyRepository.save(copy);
        return loanRepository.save(loan);
    }

    @Transactional
    public Loan updateLoan(Long id, Loan loan) {
        Loan existingLoan = getLoanById(id);

        if ("Returned".equalsIgnoreCase(existingLoan.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Returned loans cannot be edited");
        }

        validateLoan(loan);

        BookCopy oldCopy = getCopy(existingLoan.getCopyId());
        BookCopy newCopy = getCopy(loan.getCopyId());

        if (!oldCopy.getCopyId().equalsIgnoreCase(newCopy.getCopyId())) {
            if (!"Available".equalsIgnoreCase(newCopy.getStatus())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "The selected book copy is not available");
            }

            oldCopy.setStatus("Available");
            newCopy.setStatus("Borrowed");

            bookCopyRepository.save(oldCopy);
            bookCopyRepository.save(newCopy);
        }

        existingLoan.setMemberName(loan.getMemberName());
        existingLoan.setCopyId(loan.getCopyId());
        existingLoan.setBookTitle(loan.getBookTitle());
        existingLoan.setBorrowDate(loan.getBorrowDate());
        existingLoan.setDueDate(loan.getDueDate());

        return loanRepository.save(existingLoan);
    }

    @Transactional
    public Loan returnLoan(Long id) {
        Loan loan = getLoanById(id);

        if ("Returned".equalsIgnoreCase(loan.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "This book has already been returned");
        }

        BookCopy copy = getCopy(loan.getCopyId());
        copy.setStatus("Available");
        loan.setStatus("Returned");

        bookCopyRepository.save(copy);
        return loanRepository.save(loan);
    }

    @Transactional
    public void deleteLoan(Long id) {
        Loan loan = getLoanById(id);

        if ("Active".equalsIgnoreCase(loan.getStatus())) {
            BookCopy copy = getCopy(loan.getCopyId());
            copy.setStatus("Available");
            bookCopyRepository.save(copy);
        }

        loanRepository.delete(loan);
    }

    private BookCopy getCopy(String copyId) {
        return bookCopyRepository.findByCopyIdIgnoreCase(copyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Book copy not found"));
    }

    private void validateLoan(Loan loan) {
        if (loan.getMemberName() == null || loan.getMemberName().isBlank()
                || loan.getCopyId() == null || loan.getCopyId().isBlank()
                || loan.getBookTitle() == null || loan.getBookTitle().isBlank()
                || loan.getBorrowDate() == null || loan.getDueDate() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Please fill in all loan fields");
        }

        if (loan.getDueDate().isBefore(loan.getBorrowDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Due date cannot be earlier than borrow date");
        }
    }
}
