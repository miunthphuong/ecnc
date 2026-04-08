package com.ecnc.website.service;

import com.ecnc.website.dto.content.ContactRequest;
import com.ecnc.website.dto.content.ContactResponse;
import java.util.List;

public interface ContactService {
    List<ContactResponse> findAll();
    ContactResponse findById(Long id);
    ContactResponse create(ContactRequest request);
    ContactResponse update(Long id, ContactRequest request);
    void delete(Long id);
}
