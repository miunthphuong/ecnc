package com.ecnc.website.service;

import com.ecnc.website.dto.content.UserRequest;
import com.ecnc.website.dto.content.UserResponse;
import java.util.List;

public interface UserService {
    List<UserResponse> findAll();
    UserResponse findById(Long id);
    UserResponse create(UserRequest request);
    UserResponse update(Long id, UserRequest request);
    void delete(Long id);
}
