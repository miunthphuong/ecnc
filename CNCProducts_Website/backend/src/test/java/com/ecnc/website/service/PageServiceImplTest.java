package com.ecnc.website.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.ecnc.website.dto.content.PageRequest;
import com.ecnc.website.entity.Page;
import com.ecnc.website.exception.BadRequestException;
import com.ecnc.website.mapper.PageMapper;
import com.ecnc.website.repository.PageRepository;
import com.ecnc.website.service.impl.PageServiceImpl;
import java.time.Instant;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class PageServiceImplTest {

    @Mock
    private PageRepository pageRepository;

    private PageService pageService;

    @BeforeEach
    void setUp() {
        PageMapper pageMapper = new PageMapper() {
        };
        pageService = new PageServiceImpl(pageRepository, pageMapper);
    }

    @Test
    void createShouldNormalizeSlug() {
        PageRequest request = new PageRequest();
        request.setTitle("About Us");
        request.setSlug("About Us");
        request.setContent("Content");

        when(pageRepository.findBySlug("about-us")).thenReturn(Optional.empty());
        when(pageRepository.save(any(Page.class))).thenAnswer(invocation -> {
            Page page = invocation.getArgument(0);
            page.setId(1L);
            page.setCreatedAt(Instant.now());
            page.setUpdatedAt(Instant.now());
            return page;
        });

        var response = pageService.create(request);

        assertThat(response.getSlug()).isEqualTo("about-us");
    }

    @Test
    void createShouldRejectDuplicateSlug() {
        PageRequest request = new PageRequest();
        request.setTitle("About Us");
        request.setSlug("about-us");
        request.setContent("Content");

        when(pageRepository.findBySlug("about-us")).thenReturn(Optional.of(Page.builder().slug("about-us").build()));

        assertThatThrownBy(() -> pageService.create(request))
            .isInstanceOf(BadRequestException.class)
            .hasMessageContaining("Slug already exists");
    }
}
