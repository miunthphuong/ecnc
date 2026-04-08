package com.ecnc.website.dto.common;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ErrorResponse {

    @Builder.Default
    private final boolean success = false;
    private final String error;
    private final String message;
}
