package com.ecnc.website.service;

import com.ecnc.website.dto.content.NavigationGroupResponse;
import java.util.List;

public interface NavigationService {
    List<NavigationGroupResponse> getPublicNavigation();
}