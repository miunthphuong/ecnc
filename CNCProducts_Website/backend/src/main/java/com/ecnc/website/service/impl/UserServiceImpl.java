package com.ecnc.website.service.impl;

import com.ecnc.website.dto.content.UserRequest;
import com.ecnc.website.dto.content.UserResponse;
import com.ecnc.website.entity.User;
import com.ecnc.website.exception.BadRequestException;
import com.ecnc.website.exception.ResourceNotFoundException;
import com.ecnc.website.mapper.UserMapper;
import com.ecnc.website.repository.UserRepository;
import com.ecnc.website.service.UserService;
import com.ecnc.website.util.AuditActorResolver;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> findAll() {
        return userRepository.findAll().stream().map(userMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse findById(Long id) {
        return userMapper.toResponse(findUser(id));
    }

    @Override
    public UserResponse create(UserRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username already exists");
        }
        if (!StringUtils.hasText(request.getPassword())) {
            throw new BadRequestException("Password is required");
        }
        User user = User.builder()
            .username(request.getUsername())
            .password(passwordEncoder.encode(request.getPassword()))
            .role(request.getRole())
            .build();
        User savedUser = userRepository.save(user);
        log.info("Created user {} with role {}", savedUser.getUsername(), savedUser.getRole());
        return userMapper.toResponse(savedUser);
    }

    @Override
    public UserResponse update(Long id, UserRequest request) {
        User user = findUser(id);
        if (!user.getUsername().equals(request.getUsername()) && userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username already exists");
        }
        user.setUsername(request.getUsername());
        if (StringUtils.hasText(request.getPassword())) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }
        user.setRole(request.getRole());
        log.info("Updated user {}", user.getUsername());
        return userMapper.toResponse(userRepository.save(user));
    }

    @Override
    public void delete(Long id) {
        User user = findUser(id);
        user.setDeleted(true);
        user.setDeletedAt(Instant.now());
        user.setDeletedBy(AuditActorResolver.currentActor());
        userRepository.save(user);
        log.info("Soft deleted user {} by {}", user.getUsername(), user.getDeletedBy());
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
