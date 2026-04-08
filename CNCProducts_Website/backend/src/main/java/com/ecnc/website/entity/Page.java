package com.ecnc.website.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
@Table(name = "pages")
@Where(clause = "deleted = false")
@EqualsAndHashCode(callSuper = true)
public class Page extends BaseEntity {

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, unique = true, length = 200)
    private String slug;

    @Lob
    @Column(nullable = false)
    private String content;

    @Column(length = 255)
    private String metaTitle;

    @Column(length = 500)
    private String metaDescription;

    @Column(length = 255)
    private String heroImageUrl;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(length = 24)
    private NavigationSection navigationSection = NavigationSection.NONE;

    @Builder.Default
    @Column
    private boolean showInNavigation = false;

    @Builder.Default
    @Column
    private Integer navigationOrder = 0;
}
