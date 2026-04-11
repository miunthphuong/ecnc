package com.ecnc.website.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Builder.Default;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "contact_submissions")
@EqualsAndHashCode(callSuper = true)
public class ContactSubmission extends BaseEntity {

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 255)
    private String email;

    @Column(length = 120)
    private String company;

    @Column(length = 80)
    private String phone;

    @Column(length = 255)
    private String subject;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(nullable = false, length = 80, columnDefinition = "varchar(80) default 'OTHER'")
    @Default
    private String inquiryType = "OTHER";

    @Column(nullable = false, length = 80, columnDefinition = "varchar(80) default 'BUSINESS_HOURS'")
    @Default
    private String preferredCallTime = "BUSINESS_HOURS";

    @Column(name = "is_read", nullable = false)
    @Default
    private boolean read = false;
}
