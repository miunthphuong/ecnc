package com.ecnc.website.dto.content;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class NavigationItemResponse {

    private final String label;
    private final String path;
}