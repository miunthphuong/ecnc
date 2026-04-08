package com.ecnc.website.service.impl;

import com.ecnc.website.dto.content.QARequest;
import com.ecnc.website.dto.content.QAResponse;
import com.ecnc.website.entity.QA;
import com.ecnc.website.exception.ResourceNotFoundException;
import com.ecnc.website.mapper.QAMapper;
import com.ecnc.website.repository.QARepository;
import com.ecnc.website.service.QAService;
import com.ecnc.website.util.AuditActorResolver;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class QAServiceImpl implements QAService {

    private final QARepository qaRepository;
    private final QAMapper qaMapper;

    @Override
    @Transactional(readOnly = true)
    public List<QAResponse> findAll() {
        return qaRepository.findAll(Sort.by(Sort.Direction.ASC, "displayOrder")).stream()
            .map(qaMapper::toResponse)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public QAResponse findById(Long id) {
        return qaMapper.toResponse(findQa(id));
    }

    @Override
    public QAResponse create(QARequest request) {
        QA qa = QA.builder()
            .question(request.getQuestion())
            .answer(request.getAnswer())
            .displayOrder(request.getDisplayOrder())
            .build();
        QA savedQa = qaRepository.save(qa);
        log.info("Created QA item {}", savedQa.getId());
        return qaMapper.toResponse(savedQa);
    }

    @Override
    public QAResponse update(Long id, QARequest request) {
        QA qa = findQa(id);
        qa.setQuestion(request.getQuestion());
        qa.setAnswer(request.getAnswer());
        qa.setDisplayOrder(request.getDisplayOrder());
        log.info("Updated QA item {}", qa.getId());
        return qaMapper.toResponse(qaRepository.save(qa));
    }

    @Override
    public void delete(Long id) {
        QA qa = findQa(id);
        qa.setDeleted(true);
        qa.setDeletedAt(Instant.now());
        qa.setDeletedBy(AuditActorResolver.currentActor());
        qaRepository.save(qa);
        log.info("Soft deleted QA item {} by {}", qa.getId(), qa.getDeletedBy());
    }

    private QA findQa(Long id) {
        return qaRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("QA item not found"));
    }
}
