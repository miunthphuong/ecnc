package com.ecnc.website.dto.content;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class QARequest {

    @NotBlank
    @Size(max = 255)
    private String question;

    @NotBlank
    private String answer;

    @NotNull
    private Integer displayOrder;
}
