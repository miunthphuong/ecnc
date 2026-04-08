package com.ecnc.website.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import org.hibernate.annotations.Where;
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
@Table(name = "services")
@Where(clause = "deleted = false")
@EqualsAndHashCode(callSuper = true)
public class ServiceEntity extends BaseEntity {

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, unique = true, length = 200)
    private String slug;

    @Column(nullable = false, length = 500)
    private String shortDescription;

    @Lob
    @Column(nullable = false)
    private String description;

    @Column(length = 255)
    private String metaTitle;

    @Column(length = 500)
    private String metaDescription;

    @Column(length = 255)
    private String imageUrl;

    @Builder.Default
    @Column
    private boolean showInNavigation = false;

    @Builder.Default
    @Column
    private Integer navigationOrder = 0;
}
