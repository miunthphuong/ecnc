package com.ecnc.website.service;

import com.ecnc.website.dto.auth.LoginRequest;
import com.ecnc.website.dto.auth.LoginResponse;

public interface AuthService {
    LoginResponse login(LoginRequest request);
}
