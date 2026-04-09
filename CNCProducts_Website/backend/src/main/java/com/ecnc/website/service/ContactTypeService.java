package com.ecnc.website.service;

import com.ecnc.website.dto.content.ContactTypeRequest;
import com.ecnc.website.dto.content.ContactTypeResponse;
import java.util.List;

public interface ContactTypeService {
    List<ContactTypeResponse> findAll();
    List<ContactTypeResponse> findActive();
    ContactTypeResponse findById(Long id);
    ContactTypeResponse create(ContactTypeRequest request);
    ContactTypeResponse update(Long id, ContactTypeRequest request);
    void delete(Long id);
}
