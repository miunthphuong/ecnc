package com.ecnc.website.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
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
@Table(name = "contacts")
@EqualsAndHashCode(callSuper = true)
public class Contact extends BaseEntity {

    @Column(nullable = false, length = 255)
    private String email;

    @Column(nullable = false, length = 80)
    private String phone;

    @Column(nullable = false, length = 255)
    private String address;

    @Column(length = 255)
    private String mapEmbedUrl;

    @Column(length = 255)
    private String workingHours;
}
