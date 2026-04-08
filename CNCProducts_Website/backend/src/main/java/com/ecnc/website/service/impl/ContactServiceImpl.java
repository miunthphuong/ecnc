package com.ecnc.website.service.impl;

import com.ecnc.website.dto.content.ContactRequest;
import com.ecnc.website.dto.content.ContactResponse;
import com.ecnc.website.entity.Contact;
import com.ecnc.website.exception.ResourceNotFoundException;
import com.ecnc.website.mapper.ContactMapper;
import com.ecnc.website.repository.ContactRepository;
import com.ecnc.website.service.ContactService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class ContactServiceImpl implements ContactService {

    private final ContactRepository contactRepository;
    private final ContactMapper contactMapper;

    @Override
    @Transactional(readOnly = true)
    public List<ContactResponse> findAll() {
        return contactRepository.findAll().stream().map(contactMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ContactResponse findById(Long id) {
        return contactMapper.toResponse(findContact(id));
    }

    @Override
    public ContactResponse create(ContactRequest request) {
        Contact contact = Contact.builder()
            .email(request.getEmail())
            .phone(request.getPhone())
            .address(request.getAddress())
            .mapEmbedUrl(request.getMapEmbedUrl())
            .workingHours(request.getWorkingHours())
            .build();
        Contact savedContact = contactRepository.save(contact);
        log.info("Created contact record {}", savedContact.getId());
        return contactMapper.toResponse(savedContact);
    }

    @Override
    public ContactResponse update(Long id, ContactRequest request) {
        Contact contact = findContact(id);
        contact.setEmail(request.getEmail());
        contact.setPhone(request.getPhone());
        contact.setAddress(request.getAddress());
        contact.setMapEmbedUrl(request.getMapEmbedUrl());
        contact.setWorkingHours(request.getWorkingHours());
        log.info("Updated contact record {}", contact.getId());
        return contactMapper.toResponse(contactRepository.save(contact));
    }

    @Override
    public void delete(Long id) {
        Contact contact = findContact(id);
        contactRepository.delete(contact);
        log.info("Deleted contact record {}", contact.getId());
    }

    private Contact findContact(Long id) {
        return contactRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Contact not found"));
    }
}
