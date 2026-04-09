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
import org.hibernate.annotations.Where;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "contact_types")
@Where(clause = "deleted = false")
@EqualsAndHashCode(callSuper = true)
public class ContactType extends BaseEntity {

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true, length = 80)
    private String code;

    @Column(length = 255)
    private String description;

    @Default
    @Column(nullable = false, columnDefinition = "boolean default true")
    private boolean active = true;

    @Default
    @Column(nullable = false, columnDefinition = "integer default 0")
    private Integer displayOrder = 0;
}