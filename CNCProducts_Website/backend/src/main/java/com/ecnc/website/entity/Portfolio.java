package com.ecnc.website.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Lob;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;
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
@Table(name = "portfolios")
@Where(clause = "deleted = false")
@EqualsAndHashCode(callSuper = true)
public class Portfolio extends BaseEntity {

    @Column(nullable = false, length = 220)
    private String title;

    @Column(nullable = false, unique = true, length = 220)
    private String slug;

    @Lob
    @Column(nullable = false)
    private String description;

    @Column(length = 500)
    private String challengeSummary;

    @Column(length = 500)
    private String solutionSummary;

    @Column(length = 255)
    private String coverImageUrl;

    @Column(length = 255)
    private String metaTitle;

    @Column(length = 500)
    private String metaDescription;

    @Builder.Default
    @OneToMany(mappedBy = "portfolio", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PortfolioImage> images = new ArrayList<>();
}
