package com.ecnc.website.dto.content;

import com.ecnc.website.entity.ContactInquiryType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CustomerRequest {

    @NotBlank
    @Size(max = 120)
    private String name;

    @Email
    @NotBlank
    @Size(max = 255)
    private String email;

    @Size(max = 120)
    private String company;

    @Size(max = 80)
    private String phone;

    @NotNull
    private ContactInquiryType inquiryType;

    @Size(max = 255)
    private String lastSubject;
}
