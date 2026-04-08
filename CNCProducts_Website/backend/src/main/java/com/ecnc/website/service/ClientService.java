package com.ecnc.website.service;

import com.ecnc.website.dto.content.ClientRequest;
import com.ecnc.website.dto.content.ClientResponse;
import java.util.List;

public interface ClientService {
    List<ClientResponse> findAll();
    ClientResponse findById(Long id);
    ClientResponse create(ClientRequest request);
    ClientResponse update(Long id, ClientRequest request);
    void delete(Long id);
}
