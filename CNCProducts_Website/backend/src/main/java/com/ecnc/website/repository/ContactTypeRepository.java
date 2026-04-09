package com.ecnc.website.repository;

import com.ecnc.website.entity.ContactType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactTypeRepository extends JpaRepository<ContactType, Long> {
    boolean existsByCode(String code);
    boolean existsByCodeAndIdNot(String code, Long id);
    Optional<ContactType> findByCode(String code);
    List<ContactType> findAllByDeletedFalseOrderByDisplayOrderAscNameAsc();
    List<ContactType> findAllByDeletedFalseAndActiveTrueOrderByDisplayOrderAscNameAsc();
}
