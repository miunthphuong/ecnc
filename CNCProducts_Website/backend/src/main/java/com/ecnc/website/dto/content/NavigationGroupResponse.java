package com.ecnc.website.dto.content;

import java.util.List;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class NavigationGroupResponse {

    private final String key;
    private final String label;
    private final String path;
    private final List<NavigationItemResponse> items;
}