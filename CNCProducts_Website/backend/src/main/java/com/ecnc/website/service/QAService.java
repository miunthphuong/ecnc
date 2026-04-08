package com.ecnc.website.service;

import com.ecnc.website.dto.content.QARequest;
import com.ecnc.website.dto.content.QAResponse;
import java.util.List;

public interface QAService {
    List<QAResponse> findAll();
    QAResponse findById(Long id);
    QAResponse create(QARequest request);
    QAResponse update(Long id, QARequest request);
    void delete(Long id);
}
